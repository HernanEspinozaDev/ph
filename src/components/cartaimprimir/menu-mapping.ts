import type { PrintableCategory, PrintableProduct } from '@/app/actions/carta-imprimir';

export type MenuSectionKey =
  | 'combos'
  | 'pizzas'
  | 'empanadas'
  | 'hamburguesas'
  | 'sandwiches'
  | 'papas'
  | 'completos'
  | 'desayunos'
  | 'postres'
  | 'helados'
  | 'bebidas';

export const DIGITAL_MENU_QR_URL = 'https://imagenes.pasteleriahijitos.cl/qr-sucursal-logo.webp';

const EXCLUDED_CATEGORY_ALIASES = new Set(['pasteleria', 'pasteles', 'tortas', 'torta']);

export interface ExtraCategoryGroup {
  name: string;
  orden: number;
  items: PrintableProduct[];
}

const SECTION_ALIASES: Record<MenuSectionKey, string[]> = {
  combos: ['combos', 'combo'],
  pizzas: ['pizzas', 'pizza'],
  empanadas: ['empanadas', 'empanada'],
  hamburguesas: ['hamburguesas', 'hamburguesa'],
  sandwiches: ['sandwich', 'sandwiches', 'churrascos', 'churrasco'],
  papas: ['papas', 'papas fritas', 'chorrillanas'],
  completos: ['completos', 'completo'],
  desayunos: ['desayuno', 'desayunos'],
  postres: ['postres', 'postre'],
  helados: ['helados', 'helado'],
  bebidas: ['bebidas', 'bebida', 'cafeteria', 'bebidas y cafeteria', 'jugos', 'bebestibles'],
};

const ALIAS_TO_SECTION: Record<string, MenuSectionKey> = Object.entries(SECTION_ALIASES).reduce(
  (acc, [sectionKey, aliases]) => {
    for (const alias of aliases) {
      acc[alias] = sectionKey as MenuSectionKey;
    }
    return acc;
  },
  {} as Record<string, MenuSectionKey>
);

export function normalizeCategory(name: string | null | undefined): string {
  return (name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function isExcludedFromPrintableMenu(categoryName: string | null | undefined): boolean {
  return EXCLUDED_CATEGORY_ALIASES.has(normalizeCategory(categoryName));
}

export function resolveSectionKey(categoryName: string | null | undefined): MenuSectionKey | null {
  const normalized = normalizeCategory(categoryName);
  return ALIAS_TO_SECTION[normalized] ?? null;
}

export function formatClp(price: number): string {
  if (!Number.isFinite(price) || price <= 0) {
    return '$ ______';
  }
  return `$${Math.round(price).toLocaleString('es-CL')}`;
}

export function parseClpInput(raw: string): number {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function mapProductsToSections(
  products: PrintableProduct[],
  categories: PrintableCategory[]
): {
  sections: Record<MenuSectionKey, PrintableProduct[]>;
  extraCategories: ExtraCategoryGroup[];
} {
  const sections: Record<MenuSectionKey, PrintableProduct[]> = {
    combos: [],
    pizzas: [],
    empanadas: [],
    hamburguesas: [],
    sandwiches: [],
    papas: [],
    completos: [],
    desayunos: [],
    postres: [],
    helados: [],
    bebidas: [],
  };

  const categoryOrderMap = new Map<string, number>();
  for (const cat of categories) {
    categoryOrderMap.set(normalizeCategory(cat.nombre), cat.orden);
  }

  const extrasMap = new Map<string, ExtraCategoryGroup>();

  for (const product of products) {
    if (isExcludedFromPrintableMenu(product.categoria)) {
      continue;
    }

    const sectionKey = resolveSectionKey(product.categoria);
    if (sectionKey) {
      sections[sectionKey].push(product);
      continue;
    }

    const rawName = product.categoria?.trim() || 'Otros';
    const norm = normalizeCategory(rawName);
    const existing = extrasMap.get(norm);
    if (existing) {
      existing.items.push(product);
    } else {
      extrasMap.set(norm, {
        name: rawName,
        orden: categoryOrderMap.get(norm) ?? product.categoria_orden ?? 999,
        items: [product],
      });
    }
  }

  const extraCategories = Array.from(extrasMap.values()).sort(
    (a, b) => a.orden - b.orden || a.name.localeCompare(b.name, 'es')
  );

  return { sections, extraCategories };
}

export interface PhotoCandidate {
  url: string;
  label: string;
}

export function getCategoryPhotoCandidates(
  products: PrintableProduct[],
  fallbackUrl?: string
): PhotoCandidate[] {
  const seen = new Set<string>();
  const candidates: PhotoCandidate[] = [];

  for (const product of products) {
    const url = product.imagen_url?.trim();
    if (url && !seen.has(url)) {
      seen.add(url);
      candidates.push({ url, label: product.nombre });
    }
  }

  if (fallbackUrl && !seen.has(fallbackUrl)) {
    candidates.push({ url: fallbackUrl, label: 'Pastelería Hijitos' });
  }

  return candidates;
}

const R2_IMAGE_ORIGIN = 'https://imagenes.pasteleriahijitos.cl/';

export function toSameOriginImageUrl(url: string): string {
  if (url.startsWith(R2_IMAGE_ORIGIN)) {
    return `/api/admin/image-proxy?url=${encodeURIComponent(url)}`;
  }
  return url;
}
