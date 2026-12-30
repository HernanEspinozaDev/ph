'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Download,
  ExternalLink,
  Eye,
  FileText,
  ImageIcon,
  Loader2,
  Pencil,
  RefreshCw,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import {
  savePrintableMenuChanges,
  type PrintableCategory,
  type PrintableProduct,
  type PrintableProductUpdate,
} from '@/app/actions/carta-imprimir';
import {
  CategoryIcon,
  CornerFlourishes,
  CoverBrandLogo,
  OrnamentalDivider,
  type CategoryIconKey,
} from './ornaments';
import {
  DIGITAL_MENU_QR_URL,
  formatClp,
  getCategoryPhotoCandidates,
  isExcludedFromPrintableMenu,
  mapProductsToSections,
  toSameOriginImageUrl,
  type PhotoCandidate,
} from './menu-mapping';
import { ComboCard, EditableMenuRow, type ProductDraft } from './EditableMenuRow';
import { generateMenuPdf, type PaperFormat } from './generate-menu-pdf';

type TabKey = 'todas' | 'portada' | 'hoja-1' | 'hoja-2' | 'hoja-3' | 'hoja-4';
type PhotoSlotKey = 'pizzas' | 'hamburguesas' | 'postres';

interface CartaImprimirClientProps {
  initialProducts: PrintableProduct[];
  categories: PrintableCategory[];
}

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V'];

function PizzaTable({ products }: { products: PrintableProduct[] }) {
  type Row = { name: string; ingredients: string; small?: number; large?: number };
  const rows = new Map<string, Row>();
  for (const product of products) {
    const match = product.nombre.match(/^(.+?) · (22|Grande 38) cm$/i);
    const name = match?.[1] ?? product.nombre;
    const ingredients = product.ingredientes?.trim() ?? '';
    // Keep different recipes separate, even when the flavor name matches.
    const key = JSON.stringify([name, ingredients]);
    const row: Row = rows.get(key) ?? { name, ingredients };
    if (!match || match[2] === '22') row.small = product.precio;
    else row.large = product.precio;
    rows.set(key, row);
  }

  return (
    <table className="w-full carta-font-lora text-left" aria-label="Precios de pizzas por tamaño">
      <thead className="text-[#782F35] text-sm border-b border-[#B69A62]">
        <tr className="align-bottom">
          <th scope="col" className="pb-2">Sabor</th>
          <th scope="col" className="pb-2 text-right">Individual<br />22 cm</th>
          <th scope="col" className="pb-2 pl-3 text-right">Grande<br />38 cm</th>
        </tr>
      </thead>
      {Array.from(rows, ([key, row]) => (
        <tbody key={key} className="break-inside-avoid border-b border-[#B69A62]/40">
          <tr className="carta-font-playfair text-lg">
            <th scope="row" className="carta-item-title pt-2 pr-1">{row.name}</th>
            {[row.small, row.large].map((price, index) => (
              <td key={index} className="carta-item-price pt-2 pl-2 text-right font-bold tabular-nums text-[#782F35]">
                {price === undefined ? '—' : formatClp(price)}
              </td>
            ))}
          </tr>
          <tr>
            <td colSpan={3} className="carta-item-desc text-sm text-[#4D4635] pb-2">{row.ingredients}</td>
          </tr>
        </tbody>
      ))}
    </table>
  );
}

function SectionHeader({
  title,
  iconKey,
  centered = false,
}: {
  title: string;
  iconKey: CategoryIconKey;
  centered?: boolean;
}) {
  if (centered) {
    return (
      <div className="carta-section-heading flex items-center justify-center gap-4 mb-6">
        <span className="h-px flex-1 bg-[#B69A62]" />
        <CategoryIcon sectionKey={iconKey} />
        <h2 className="carta-sheet-section-title carta-font-cinzel text-[26px] leading-[32px] tracking-[1.5px] font-bold text-[#782F35] uppercase text-center">
          {title}
        </h2>
        <span className="h-px flex-1 bg-[#B69A62]" />
      </div>
    );
  }

  return (
    <div className="carta-section-heading flex items-center gap-2 border-b-2 border-[#782F35] pb-1.5 mb-5">
      <CategoryIcon sectionKey={iconKey} />
      <h2 className="carta-sheet-section-title carta-font-cinzel text-[24px] leading-[30px] tracking-[1.5px] font-bold text-[#782F35] uppercase">
        {title}
      </h2>
    </div>
  );
}

function SheetHeader({
  badgeText,
  subtitle,
}: {
  badgeText: string;
  subtitle: string;
}) {
  return (
    <header className="carta-sheet-header text-center pb-5 mb-7 border-b-2 border-[#B69A62]">
      <div className="flex items-center justify-center gap-2 mb-2">
        <span className="h-px w-12 bg-[#B69A62]" />
        <span
          className="carta-badge-burdeos inline-flex items-center justify-center px-4 py-1 rounded-full carta-font-lora text-[12px] leading-[16px] tracking-[1.2px] font-semibold uppercase"
          role="status"
        >
          {badgeText}
        </span>
        <span className="h-px w-12 bg-[#B69A62]" />
      </div>

      <h1 className="carta-sheet-title carta-font-playfair text-[32px] md:text-[48px] leading-[38px] md:leading-[54px] tracking-[2px] font-bold text-[#782F35] uppercase mt-1">
        PASTELERÍA HIJITOS
      </h1>

      <p className="carta-sheet-subtitle carta-font-playfair italic text-[17px] leading-[24px] tracking-[0.5px] font-semibold text-[#4D4635] mt-1 max-w-2xl mx-auto">
        {subtitle}
      </p>
    </header>
  );
}

function SheetFooter({
  pageNumber,
  totalPages,
  editMode,
}: {
  pageNumber: number;
  totalPages: number;
  editMode: boolean;
}) {
  return (
    <footer className="carta-sheet-footer mt-8 pt-4 border-t-2 border-[#B69A62] flex flex-wrap items-center justify-between gap-4 text-[#4D4635]">
      <p className="carta-font-lora text-[14px] leading-[20px] italic">
        Pastelería Hijitos · Comida rápida y sabores de la casa
      </p>
      {editMode && (
        <p className="no-print carta-font-lora text-[12px] font-semibold text-[#782F35]">
          Haz clic sobre cualquier precio, nombre o descripción para editarlo
        </p>
      )}
      <span className="carta-font-lora text-[14px] font-bold tracking-[1px] text-[#782F35] uppercase">
        Página {pageNumber} de {totalPages}
      </span>
    </footer>
  );
}

function StrategicPhoto({
  candidates,
  currentIndex,
  caption,
  alt,
  heightClass,
  photoClass = 'carta-photo-img',
  onNext,
  onHideSlot,
}: {
  candidates: PhotoCandidate[];
  currentIndex: number;
  caption: string;
  alt: string;
  heightClass: string;
  photoClass?: string;
  onNext: () => void;
  onHideSlot: () => void;
}) {
  if (candidates.length === 0) return null;
  const active = candidates[currentIndex % candidates.length];

  return (
    <figure className="carta-box-beige p-2 rounded relative group">
      <div className="no-print absolute top-3 right-3 z-10 flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
        {candidates.length > 1 && (
          <button
            type="button"
            onClick={onNext}
            title={`Cambiar foto (${(currentIndex % candidates.length) + 1}/${candidates.length})`}
            className="inline-flex items-center gap-1 bg-[#F3E8D0]/95 text-[#782F35] border border-[#B69A62] px-2 py-1 rounded text-[11px] font-semibold shadow-sm hover:bg-white"
          >
            <RefreshCw className="w-3 h-3" />
            Foto {(currentIndex % candidates.length) + 1}/{candidates.length}
          </button>
        )}
        <button
          type="button"
          onClick={onHideSlot}
          title="Ocultar esta foto"
          className="bg-[#F3E8D0]/95 text-[#4D4635] border border-[#B69A62] p-1 rounded shadow-sm hover:text-[#782F35] hover:bg-white"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
      <img
        src={toSameOriginImageUrl(active.url)}
        alt={alt}
        className={`w-full ${heightClass} ${photoClass} object-cover rounded-sm sepia-[0.12] contrast-105`}
      />
      <figcaption className="carta-font-lora text-[12px] leading-[16px] text-[#4D4635] text-center mt-1.5 italic">
        {caption}
      </figcaption>
    </figure>
  );
}

export default function CartaImprimirClient({
  initialProducts,
  categories,
}: CartaImprimirClientProps) {
  const router = useRouter();
  const [baseProducts, setBaseProducts] = useState<PrintableProduct[]>(initialProducts);
  const [drafts, setDrafts] = useState<Record<number, ProductDraft>>({});
  const [hiddenIds, setHiddenIds] = useState<Set<number>>(new Set());
  const [activeTab, setActiveTab] = useState<TabKey>('todas');
  const [editMode, setEditMode] = useState(true);
  const [showPhotos, setShowPhotos] = useState(true);
  const [hiddenPhotoSlots, setHiddenPhotoSlots] = useState<Set<PhotoSlotKey>>(new Set());
  const [includeUnavailable, setIncludeUnavailable] = useState(false);
  const [inkSaver, setInkSaver] = useState(false);
  const [photoIndexBySlot, setPhotoIndexBySlot] = useState<Record<PhotoSlotKey, number>>({
    pizzas: 0,
    hamburguesas: 0,
    postres: 0,
  });
  const [saving, setSaving] = useState(false);
  const [paperFormat, setPaperFormat] = useState<PaperFormat>('letter');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);
  const [lastPdfUrl, setLastPdfUrl] = useState<string | null>(null);
  const [popupBlockedUrl, setPopupBlockedUrl] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const pdfStageRef = useRef<HTMLDivElement>(null);
  const lastPdfUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (lastPdfUrlRef.current) {
        URL.revokeObjectURL(lastPdfUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setBaseProducts(initialProducts);
  }, [initialProducts]);

  useEffect(() => {
    if (inkSaver) {
      document.documentElement.classList.add('carta-print-white');
      document.body.classList.add('carta-print-white');
    } else {
      document.documentElement.classList.remove('carta-print-white');
      document.body.classList.remove('carta-print-white');
    }
    return () => {
      document.documentElement.classList.remove('carta-print-white');
      document.body.classList.remove('carta-print-white');
    };
  }, [inkSaver]);

  const baseById = useMemo(() => {
    const map = new Map<number, PrintableProduct>();
    for (const p of baseProducts) {
      map.set(p.id, p);
    }
    return map;
  }, [baseProducts]);

  const mergedProducts = useMemo(() => {
    return baseProducts.map((p) => {
      const draft = drafts[p.id];
      if (!draft) return p;
      return {
        ...p,
        nombre: draft.nombre,
        precio: draft.precio,
        ingredientes: draft.ingredientes,
      };
    });
  }, [baseProducts, drafts]);

  const visibleProducts = useMemo(() => {
    return mergedProducts.filter((p) => {
      if (isExcludedFromPrintableMenu(p.categoria)) return false;
      if (hiddenIds.has(p.id)) return false;
      if (!includeUnavailable) {
        if (p.disponible !== 1) return false;
        if (p.gestionar_stock === 1 && p.stock <= 0) return false;
      }
      return true;
    });
  }, [mergedProducts, hiddenIds, includeUnavailable]);

  const { sections, extraCategories } = useMemo(
    () => mapProductsToSections(visibleProducts, categories),
    [visibleProducts, categories]
  );

  // Also gather photo candidates across all baseProducts in each category (even if an item has no stock, its photo might still be great)
  const { sections: allCategoryProducts } = useMemo(
    () => mapProductsToSections(mergedProducts, categories),
    [mergedProducts, categories]
  );

  const photoCandidates = useMemo(
    () => ({
      pizzas: getCategoryPhotoCandidates(allCategoryProducts.pizzas),
      hamburguesas: getCategoryPhotoCandidates(allCategoryProducts.hamburguesas),
      postres: getCategoryPhotoCandidates(allCategoryProducts.postres),
    }),
    [allCategoryProducts]
  );

  const modifiedEntries = useMemo(() => Object.entries(drafts), [drafts]);
  const modifiedCount = modifiedEntries.length;

  const hasExtraSheet = extraCategories.length > 0;
  const totalMenuPages = hasExtraSheet ? 4 : 3;
  const totalRoman = ROMAN_NUMERALS[totalMenuPages - 1];

  const handleUpdateProduct = (id: number, patch: Partial<ProductDraft>) => {
    const original = baseById.get(id);
    if (!original) return;

    setStatusBanner(null);
    setDrafts((prev) => {
      const current = prev[id] ?? {
        nombre: original.nombre,
        precio: original.precio,
        ingredientes: original.ingredientes,
      };
      const next: ProductDraft = {
        nombre: patch.nombre !== undefined ? patch.nombre : current.nombre,
        precio: patch.precio !== undefined ? patch.precio : current.precio,
        ingredientes: patch.ingredientes !== undefined ? patch.ingredientes : current.ingredientes,
      };

      const isSameAsOriginal =
        next.nombre === original.nombre &&
        next.precio === original.precio &&
        (next.ingredientes ?? null) === (original.ingredientes ?? null);

      if (isSameAsOriginal) {
        const clone = { ...prev };
        delete clone[id];
        return clone;
      }

      return { ...prev, [id]: next };
    });
  };

  const handleRevertProduct = (id: number) => {
    setDrafts((prev) => {
      if (!prev[id]) return prev;
      const clone = { ...prev };
      delete clone[id];
      return clone;
    });
  };

  const handleHideProduct = (id: number) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleSaveToD1 = async () => {
    if (modifiedCount === 0 || saving) return;
    setSaving(true);
    setStatusBanner(null);

    const payload: PrintableProductUpdate[] = modifiedEntries.map(([idStr, draft]) => ({
      id: Number(idStr),
      nombre: draft.nombre,
      precio: draft.precio,
      ingredientes: draft.ingredientes,
    }));

    try {
      const result = await savePrintableMenuChanges(payload);
      if (!result.success) {
        setStatusBanner({
          type: 'error',
          message: result.error || 'No se pudieron guardar los cambios en D1.',
        });
        return;
      }

      const updatesMap = new Map(payload.map((item) => [item.id, item]));
      setBaseProducts((prev) =>
        prev.map((prod) => {
          const updated = updatesMap.get(prod.id);
          if (!updated) return prod;
          return {
            ...prod,
            nombre: updated.nombre,
            precio: updated.precio,
            ingredientes: updated.ingredientes,
          };
        })
      );
      setDrafts({});
      setStatusBanner({
        type: 'success',
        message: `Se guardaron ${result.updatedCount ?? payload.length} producto(s) en Cloudflare D1.`,
      });
      router.refresh();
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Error inesperado al guardar.';
      setStatusBanner({ type: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardAll = () => {
    setDrafts({});
    setStatusBanner(null);
  };

  const cyclePhoto = (slot: PhotoSlotKey) => {
    setPhotoIndexBySlot((prev) => ({
      ...prev,
      [slot]: prev[slot] + 1,
    }));
  };

  const hidePhotoSlot = (slot: PhotoSlotKey) => {
    setHiddenPhotoSlots((prev) => {
      const next = new Set(prev);
      next.add(slot);
      return next;
    });
  };

  const showSectionList = (items: PrintableProduct[], rowEditable: boolean) => (
    <ul className="carta-item-list flex flex-col gap-4">
      {items.map((product) => (
        <EditableMenuRow
          key={product.id}
          product={product}
          isModified={rowEditable && Boolean(drafts[product.id])}
          editMode={rowEditable}
          onUpdate={handleUpdateProduct}
          onRevert={handleRevertProduct}
          onHide={handleHideProduct}
        />
      ))}
    </ul>
  );

  const handleExportPdf = async (mode: 'view' | 'download') => {
    if (isGeneratingPdf || baseProducts.length === 0) return;

    let previewWindow: Window | null = null;
    if (mode === 'view') {
      previewWindow = window.open('', '_blank');
      if (previewWindow) {
        try {
          previewWindow.document.title = 'Generando PDF — Pastelería Hijitos';
          previewWindow.document.body.innerHTML =
            '<div style="font-family:Georgia,serif;background:#F3E8D0;color:#782F35;min-height:100vh;display:flex;align-items:center;justify-content:center;margin:0;font-size:20px;">Generando PDF de la carta completa...</div>';
        } catch {
          // Ignore cross-window document write issues
        }
      }
    }

    setIsGeneratingPdf(true);
    setPdfProgress(null);
    setPopupBlockedUrl(null);
    setStatusBanner(null);

    try {
      // Wait for the off-screen PDF stage to mount and settle
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });

      const stage = pdfStageRef.current;
      const sheetElements = stage
        ? Array.from(stage.querySelectorAll<HTMLElement>('[data-pdf-sheet="true"]'))
        : [];

      const blob = await generateMenuPdf({
        sheetElements,
        paperFormat,
        inkSaver,
        onProgress: (current, total) => setPdfProgress({ current, total }),
      });

      if (lastPdfUrlRef.current) {
        URL.revokeObjectURL(lastPdfUrlRef.current);
      }
      const nextUrl = URL.createObjectURL(blob);
      lastPdfUrlRef.current = nextUrl;
      setLastPdfUrl(nextUrl);

      if (mode === 'download') {
        const anchor = document.createElement('a');
        anchor.href = nextUrl;
        anchor.download = 'Carta-Pasteleria-Hijitos.pdf';
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setStatusBanner({
          type: 'success',
          message: 'PDF descargado con todas las hojas de la carta (1 hoja por página).',
        });
      } else if (previewWindow && !previewWindow.closed) {
        previewWindow.location.href = nextUrl;
      } else {
        setPopupBlockedUrl(nextUrl);
        setStatusBanner({
          type: 'error',
          message: 'El navegador bloqueó la nueva pestaña. Usa los botones de abajo para abrir o descargar el PDF.',
        });
      }
    } catch (error: unknown) {
      if (previewWindow && !previewWindow.closed) {
        previewWindow.close();
      }
      const message =
        error instanceof Error ? error.message : 'No se pudo generar el PDF de la carta.';
      setStatusBanner({ type: 'error', message });
    } finally {
      setIsGeneratingPdf(false);
      setPdfProgress(null);
    }
  };

  const shouldRender = (tab: Exclude<TabKey, 'todas'>) =>
    activeTab === 'todas' || activeTab === tab;

  const navTabs: Array<{ key: TabKey; label: string }> = [
    { key: 'todas', label: 'Carta Completa' },
    { key: 'portada', label: 'Portada' },
    { key: 'hoja-1', label: 'I. Especialidades' },
    { key: 'hoja-2', label: 'II. Sándwiches' },
    { key: 'hoja-3', label: 'III. Postres y Bebidas' },
    ...(hasExtraSheet ? [{ key: 'hoja-4' as TabKey, label: 'IV. Otras' }] : []),
  ];

  const hasPizzasPhoto =
    showPhotos && !hiddenPhotoSlots.has('pizzas') && photoCandidates.pizzas.length > 0;
  const hasHamburguesasPhoto =
    showPhotos && !hiddenPhotoSlots.has('hamburguesas') && photoCandidates.hamburguesas.length > 0;
  const hasPostresPhoto =
    showPhotos && !hiddenPhotoSlots.has('postres') && photoCandidates.postres.length > 0;

  return (
    <div
      className={`carta-vintage-paper min-h-screen pb-12 ${
        inkSaver ? 'carta-ink-saver' : ''
      }`}
    >
      {/* Sticky Admin & Print Toolbar (Screen Only) */}
      <header className="no-print sticky top-0 z-40 bg-[#F3E8D0]/95 backdrop-blur-sm border-b-2 border-[#B69A62] shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 space-y-2.5">
          {/* Row 1: Navigation & Primary Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/ventas"
                className="inline-flex items-center gap-1.5 bg-[#DCC9A7] text-[#252321] border border-[#B69A62] px-3 py-1.5 rounded text-[13px] font-semibold hover:bg-[#F3E8D0] hover:border-[#782F35] transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-[#782F35]" />
                Panel Ventas
              </Link>

              <nav aria-label="Hojas de la carta" className="flex flex-wrap items-center gap-1.5">
                {navTabs.map((tab) => {
                  const isActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`px-3 py-1.5 rounded text-[13px] font-semibold border transition-colors ${
                        isActive
                          ? 'bg-[#782F35] text-[#FBF0D8] border-[#B69A62]'
                          : 'bg-[#DCC9A7] text-[#252321] border-[#B69A62] hover:bg-[#F3E8D0] hover:border-[#782F35]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {modifiedCount > 0 && (
                <>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#782F35]/10 border border-[#782F35]/40 text-[#782F35] text-[12px] font-bold">
                    {modifiedCount} cambio{modifiedCount === 1 ? '' : 's'} sin guardar
                  </span>
                  <button
                    type="button"
                    onClick={handleDiscardAll}
                    disabled={saving}
                    className="inline-flex items-center gap-1 bg-white text-[#4D4635] border border-[#B69A62] px-3 py-1.5 rounded text-[13px] font-semibold hover:bg-[#DCC9A7]/50 disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Descartar
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveToD1}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 bg-[#782F35] text-[#FBF0D8] border border-[#B69A62] px-3.5 py-1.5 rounded text-[13px] font-semibold hover:bg-[#5e2429] disabled:opacity-60 shadow-sm"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Guardando...' : 'Guardar en D1'}
                  </button>
                </>
              )}

              <div className="inline-flex items-center rounded border border-[#B69A62] bg-[#DCC9A7] p-0.5 text-[12px] font-semibold">
                <button
                  type="button"
                  onClick={() => setPaperFormat('letter')}
                  disabled={isGeneratingPdf}
                  className={`px-2 py-1 rounded-sm transition-colors ${
                    paperFormat === 'letter'
                      ? 'bg-[#782F35] text-[#FBF0D8]'
                      : 'text-[#252321] hover:bg-[#F3E8D0]'
                  }`}
                >
                  Carta
                </button>
                <button
                  type="button"
                  onClick={() => setPaperFormat('a4')}
                  disabled={isGeneratingPdf}
                  className={`px-2 py-1 rounded-sm transition-colors ${
                    paperFormat === 'a4'
                      ? 'bg-[#782F35] text-[#FBF0D8]'
                      : 'text-[#252321] hover:bg-[#F3E8D0]'
                  }`}
                >
                  A4
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleExportPdf('view')}
                disabled={isGeneratingPdf || baseProducts.length === 0}
                className="inline-flex items-center gap-1.5 bg-[#782F35] text-[#FBF0D8] border border-[#B69A62] px-3.5 py-1.5 rounded text-[13px] font-bold hover:bg-[#5e2429] disabled:opacity-60 transition-colors shadow-sm"
              >
                {isGeneratingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
                {isGeneratingPdf && pdfProgress
                  ? `Generando PDF ${pdfProgress.current}/${pdfProgress.total}...`
                  : 'Ver PDF'}
              </button>

              <button
                type="button"
                onClick={() => handleExportPdf('download')}
                disabled={isGeneratingPdf || baseProducts.length === 0}
                className="inline-flex items-center gap-1.5 bg-white text-[#782F35] border-2 border-[#782F35] px-3 py-1.5 rounded text-[13px] font-bold hover:bg-[#782F35] hover:text-[#FBF0D8] disabled:opacity-60 transition-colors"
              >
                <Download className="w-4 h-4" />
                Descargar PDF
              </button>
            </div>
          </div>

          {/* Row 2: Editor & Print Options */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1.5 border-t border-[#B69A62]/50 text-[12px] text-[#4D4635]">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-semibold">
                <input
                  type="checkbox"
                  checked={editMode}
                  onChange={(e) => setEditMode(e.target.checked)}
                  className="rounded border-[#B69A62] text-[#782F35] focus:ring-[#782F35]"
                />
                <Pencil className="w-3.5 h-3.5 text-[#782F35]" />
                Edición rápida
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-semibold">
                <input
                  type="checkbox"
                  checked={showPhotos}
                  onChange={(e) => {
                    setShowPhotos(e.target.checked);
                    if (e.target.checked) setHiddenPhotoSlots(new Set());
                  }}
                  className="rounded border-[#B69A62] text-[#782F35] focus:ring-[#782F35]"
                />
                <ImageIcon className="w-3.5 h-3.5 text-[#782F35]" />
                Fotos en hojas
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-semibold">
                <input
                  type="checkbox"
                  checked={includeUnavailable}
                  onChange={(e) => setIncludeUnavailable(e.target.checked)}
                  className="rounded border-[#B69A62] text-[#782F35] focus:ring-[#782F35]"
                />
                Mostrar no disponibles / sin stock
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none font-semibold">
                <input
                  type="checkbox"
                  checked={inkSaver}
                  onChange={(e) => setInkSaver(e.target.checked)}
                  className="rounded border-[#B69A62] text-[#782F35] focus:ring-[#782F35]"
                />
                Ahorro de tinta (fondo blanco)
              </label>

              {hiddenIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => setHiddenIds(new Set())}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#DCC9A7] text-[#782F35] font-semibold hover:bg-white border border-[#B69A62]"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Mostrar {hiddenIds.size} oculto{hiddenIds.size === 1 ? '' : 's'}
                </button>
              )}
            </div>

            <span className="italic hidden md:inline">
              {visibleProducts.length} productos visibles · Edita precios directo en la hoja y guarda en D1
            </span>
          </div>

          {(statusBanner || popupBlockedUrl) && (
            <div
              role="alert"
              className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded text-[13px] font-semibold border ${
                statusBanner?.type === 'success'
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                  : 'bg-red-50 text-red-900 border-red-300'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {statusBanner?.type === 'success' && <Check className="w-4 h-4 text-emerald-700" />}
                {statusBanner?.message}
              </span>
              <div className="flex items-center gap-2">
                {(popupBlockedUrl || (statusBanner?.type === 'success' && lastPdfUrl)) && (
                  <a
                    href={popupBlockedUrl || lastPdfUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#782F35] text-[#FBF0D8] text-[12px] hover:bg-[#5e2429]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Abrir PDF en nueva pestaña
                  </a>
                )}
                {popupBlockedUrl && (
                  <a
                    href={popupBlockedUrl}
                    download="Carta-Pasteleria-Hijitos.pdf"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white text-[#782F35] border border-[#782F35] text-[12px]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Descargar PDF
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setStatusBanner(null);
                    setPopupBlockedUrl(null);
                  }}
                  className="p-0.5 rounded hover:bg-black/5"
                  aria-label="Cerrar aviso"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Printable Menu Sheets Container */}
      {(() => {
        const renderSheets = (forPdf: boolean) => {
          const rowEditable = forPdf ? false : editMode;
          const showSheet = (tab: Exclude<TabKey, 'todas'>) => forPdf || shouldRender(tab);
          const pdfAttr = forPdf ? 'true' : undefined;

          return (
            <>
              {/* ==================== PORTADA ==================== */}
              {showSheet('portada') && (
                <article
                  data-pdf-sheet={pdfAttr}
                  className="carta-sheet carta-book-spine max-w-4xl w-full mx-auto p-2 md:p-4"
                >
                  <div className="carta-cover-frame border-2 border-[#782F35] p-2 md:p-4">
                    <div className="carta-cover-inner border border-[#B69A62] px-6 py-10 md:px-8 relative flex flex-col items-center justify-between gap-8 min-h-[780px]">
                      <CornerFlourishes variant="cover" />

                      <header className="text-center flex flex-col items-center gap-4 pt-2">
                        <div className="flex items-center justify-center gap-2">
                          <span className="h-px w-10 bg-[#B69A62]" />
                          <span className="carta-badge-burdeos inline-flex items-center justify-center px-4 py-1 rounded-full carta-font-lora text-[12px] tracking-[1.2px] font-semibold uppercase">
                            Carta de Comida Rápida
                          </span>
                          <span className="h-px w-10 bg-[#B69A62]" />
                        </div>

                        <h1 className="carta-font-playfair text-[32px] md:text-[52px] leading-[38px] md:leading-[58px] tracking-[2px] font-bold text-[#782F35] uppercase">
                          PASTELERÍA HIJITOS
                        </h1>

                        <OrnamentalDivider variant="star" />

                        <p className="carta-font-playfair italic text-[18px] leading-[26px] tracking-[0.5px] font-semibold text-[#4D4635] max-w-xl">
                          Comida Rápida · Pizzas, Sándwiches, Completos, Hamburguesas y Más
                        </p>
                      </header>

                      <section className="flex flex-col items-center gap-5 my-1">
                        <figure className="flex flex-col items-center">
                          <CoverBrandLogo />
                        </figure>
                        <OrnamentalDivider variant="three-dots" className="w-full max-w-xs" />
                      </section>

                      <section className="w-full max-w-2xl space-y-4">
                        <div className="carta-box-beige rounded p-5">
                          <h2 className="carta-font-cinzel text-[22px] leading-[28px] tracking-[1.5px] font-bold text-[#782F35] uppercase text-center mb-4">
                            Índice de la Carta
                          </h2>

                          <div className="carta-print-grid-index grid grid-cols-1 md:grid-cols-3 gap-3.5 items-stretch">
                            <button
                              type="button"
                              onClick={() => setActiveTab('hoja-1')}
                              className="bg-[#F3E8D0] text-[#252321] border border-[#B69A62] hover:border-[#782F35] rounded p-3.5 flex flex-col justify-between gap-1 text-left transition-colors"
                            >
                              <div>
                                <span className="carta-font-lora text-[11px] font-semibold tracking-[1.2px] text-[#782F35] uppercase">
                                  Página I
                                </span>
                                <h3 className="carta-font-lora text-[18px] font-bold text-[#252321] mt-0.5">
                                  Especialidades
                                </h3>
                              </div>
                              <p className="carta-font-lora text-[13px] text-[#4D4635]">
                                Combos, pizzas, empanadas y hamburguesas.
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => setActiveTab('hoja-2')}
                              className="bg-[#F3E8D0] text-[#252321] border border-[#B69A62] hover:border-[#782F35] rounded p-3.5 flex flex-col justify-between gap-1 text-left transition-colors"
                            >
                              <div>
                                <span className="carta-font-lora text-[11px] font-semibold tracking-[1.2px] text-[#782F35] uppercase">
                                  Página II
                                </span>
                                <h3 className="carta-font-lora text-[18px] font-bold text-[#252321] mt-0.5">
                                  Sándwiches y Clásicos
                                </h3>
                              </div>
                              <p className="carta-font-lora text-[13px] text-[#4D4635]">
                                Sándwiches, completos, as, papas y desayunos.
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => setActiveTab('hoja-3')}
                              className="bg-[#F3E8D0] text-[#252321] border border-[#B69A62] hover:border-[#782F35] rounded p-3.5 flex flex-col justify-between gap-1 text-left transition-colors"
                            >
                              <div>
                                <span className="carta-font-lora text-[11px] font-semibold tracking-[1.2px] text-[#782F35] uppercase">
                                  Página III
                                </span>
                                <h3 className="carta-font-lora text-[18px] font-bold text-[#252321] mt-0.5">
                                  Postres y Bebidas
                                </h3>
                              </div>
                              <p className="carta-font-lora text-[13px] text-[#4D4635]">
                                Postres, helados, bebidas y cafetería.
                              </p>
                            </button>
                          </div>
                        </div>

                        <div className="bg-[#F3E8D0] border-2 border-[#B69A62] rounded p-3.5 flex flex-col sm:flex-row items-center gap-4">
                          <div className="bg-white p-1.5 rounded-sm border border-[#B69A62] shrink-0">
                            <img
                              src={toSameOriginImageUrl(DIGITAL_MENU_QR_URL)}
                              alt="Código QR Carta Digital Pastelería Hijitos"
                              className="w-24 h-24 object-contain"
                            />
                          </div>
                          <div className="text-center sm:text-left">
                            <p className="carta-font-cinzel text-[15px] font-bold text-[#782F35] uppercase tracking-[1px]">
                              Carta Digital y Pastelería del Día
                            </p>
                            <p className="carta-font-lora text-[13px] leading-[18px] text-[#252321] mt-1">
                              Escanea el código QR para ver nuestra carta digital con fotos actualizadas y la pastelería disponible hoy.
                            </p>
                            <p className="carta-font-lora text-[12px] font-semibold text-[#782F35] mt-1">
                              pasteleriahijitos.cl/sucursal
                            </p>
                          </div>
                        </div>
                      </section>

                      <footer className="text-center pt-1">
                        <p className="carta-font-lora text-[14px] text-[#4D4635] italic">
                          Pastelería Hijitos · Comida rápida y sabores de la casa · Cartagena, Chile
                        </p>
                      </footer>
                    </div>
                  </div>
                </article>
              )}

              {/* ==================== HOJA I: ESPECIALIDADES DE LA CASA ==================== */}
              {showSheet('hoja-1') && (
                <article data-pdf-sheet={pdfAttr} className="carta-sheet w-full p-2 md:p-4">
                  <div className="carta-sheet-inner border border-[#782F35] p-6 md:p-8 relative flex flex-col">
                    <CornerFlourishes variant="page" />

                    <SheetHeader
                      badgeText={`Hoja I de ${totalRoman}`}
                      subtitle="Nuestra carta de especialidades."
                    />

                    <div data-pdf-body="true" className="carta-sheet-body flex-1 flex flex-col">
                      {sections.combos.length > 0 && (
                        <>
                          <section className="carta-combos-section mb-8">
                            <SectionHeader title="COMBOS" iconKey="combos" centered />
                            <div className="carta-print-grid-3 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                              {sections.combos.map((combo) => (
                                <ComboCard
                                  key={combo.id}
                                  product={combo}
                                  isModified={rowEditable && Boolean(drafts[combo.id])}
                                  editMode={rowEditable}
                                  onUpdate={handleUpdateProduct}
                                  onRevert={handleRevertProduct}
                                  onHide={handleHideProduct}
                                />
                              ))}
                            </div>
                          </section>
                          <OrnamentalDivider variant="three-dots" className="carta-divider-pdf my-8" />
                        </>
                      )}

                      <div className="carta-print-grid-2 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left Column: Pizzas */}
                        <section className="lg:col-span-6 carta-print-col-6 lg:pr-6 lg:border-r lg:border-[#B69A62] carta-print-col-divider">
                          <SectionHeader title="PIZZAS" iconKey="pizzas" />

                          {sections.pizzas.length > 0 ? (
                            <>
                              {hasPizzasPhoto && (
                                <div className="carta-photo-wrap mb-6">
                                  <StrategicPhoto
                                    candidates={photoCandidates.pizzas}
                                    currentIndex={photoIndexBySlot.pizzas}
                                    caption="Horneadas al momento con masa clásica de la casa"
                                    alt="Pizza artesanal recién horneada de Pastelería Hijitos"
                                    heightClass="h-44"
                                    photoClass="carta-photo-img-pizzas"
                                    onNext={() => cyclePhoto('pizzas')}
                                    onHideSlot={() => hidePhotoSlot('pizzas')}
                                  />
                                </div>
                              )}
                              <PizzaTable products={sections.pizzas} />
                              {rowEditable && (
                                <details className="no-print mt-4">
                                  <summary className="cursor-pointer text-[#782F35] font-semibold mb-3">
                                    Editar u ocultar pizzas por tamaño
                                  </summary>
                                  {showSectionList(sections.pizzas, true)}
                                </details>
                              )}
                            </>
                          ) : (
                            <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                              Sin productos disponibles en esta sección.
                            </p>
                          )}
                        </section>

                        {/* Right Column: Empanadas & Hamburguesas */}
                        <div className="lg:col-span-6 carta-print-col-6 carta-col-stack flex flex-col gap-9">
                          <section>
                            <SectionHeader title="EMPANADAS" iconKey="empanadas" />
                            {sections.empanadas.length > 0 ? (
                              showSectionList(sections.empanadas, rowEditable)
                            ) : (
                              <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                                Sin productos disponibles en esta sección.
                              </p>
                            )}
                          </section>

                          <section>
                            <SectionHeader title="HAMBURGUESAS" iconKey="hamburguesas" />

                            {hasHamburguesasPhoto && (
                              <div className="carta-photo-wrap mb-6">
                                <StrategicPhoto
                                  candidates={photoCandidates.hamburguesas}
                                  currentIndex={photoIndexBySlot.hamburguesas}
                                  caption="Preparadas a la plancha al estilo diner clásico"
                                  alt="Hamburguesa clásica de Pastelería Hijitos"
                                  heightClass="h-40"
                                  photoClass="carta-photo-img"
                                  onNext={() => cyclePhoto('hamburguesas')}
                                  onHideSlot={() => hidePhotoSlot('hamburguesas')}
                                />
                              </div>
                            )}

                            {sections.hamburguesas.length > 0 ? (
                              showSectionList(sections.hamburguesas, rowEditable)
                            ) : (
                              <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                                Sin productos disponibles en esta sección.
                              </p>
                            )}
                          </section>
                        </div>
                      </div>
                    </div>

                    <SheetFooter pageNumber={1} totalPages={totalMenuPages} editMode={rowEditable} />
                  </div>
                </article>
              )}

              {/* ==================== HOJA II: SÁNDWICHES Y COMIDA RÁPIDA ==================== */}
              {showSheet('hoja-2') && (
                <article data-pdf-sheet={pdfAttr} className="carta-sheet w-full p-2 md:p-4">
                  <div className="carta-sheet-inner border border-[#782F35] p-6 md:p-8 relative flex flex-col">
                    <CornerFlourishes variant="page" />

                    <SheetHeader
                      badgeText={`Hoja II de ${totalRoman}`}
                      subtitle="Los clásicos que siempre gustan."
                    />

                    <div data-pdf-body="true" className="carta-sheet-body flex-1 flex flex-col">
                      <div className="carta-print-grid-2 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left Column: Sándwiches & Papas */}
                        <div className="lg:col-span-6 carta-print-col-6 lg:pr-6 lg:border-r lg:border-[#B69A62] carta-print-col-divider carta-col-stack flex flex-col gap-9">
                          <section>
                            <SectionHeader title="SÁNDWICHES" iconKey="sandwiches" />
                            {sections.sandwiches.length > 0 ? (
                              showSectionList(sections.sandwiches, rowEditable)
                            ) : (
                              <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                                Sin productos disponibles en esta sección.
                              </p>
                            )}
                          </section>

                          <section className="carta-box-beige rounded p-6">
                            <SectionHeader title="PAPAS" iconKey="papas" />
                            {sections.papas.length > 0 ? (
                              showSectionList(sections.papas, rowEditable)
                            ) : (
                              <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                                Sin productos disponibles en esta sección.
                              </p>
                            )}
                          </section>
                        </div>

                        {/* Right Column: Completos & Desayunos */}
                        <div className="lg:col-span-6 carta-print-col-6 carta-col-stack flex flex-col gap-9">
                          <section>
                            <SectionHeader title="COMPLETOS" iconKey="completos" />
                            {sections.completos.length > 0 ? (
                              showSectionList(sections.completos, rowEditable)
                            ) : (
                              <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                                Sin productos disponibles en esta sección.
                              </p>
                            )}
                          </section>

                          <OrnamentalDivider variant="single-dot" />

                          <section>
                            <SectionHeader title="DESAYUNOS" iconKey="desayunos" />
                            {sections.desayunos.length > 0 ? (
                              showSectionList(sections.desayunos, rowEditable)
                            ) : (
                              <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                                Sin productos disponibles en esta sección.
                              </p>
                            )}
                          </section>
                        </div>
                      </div>
                    </div>

                    <SheetFooter pageNumber={2} totalPages={totalMenuPages} editMode={rowEditable} />
                  </div>
                </article>
              )}

              {/* ==================== HOJA III: POSTRES, HELADOS Y BEBIDAS ==================== */}
              {showSheet('hoja-3') && (
                <article data-pdf-sheet={pdfAttr} className="carta-sheet w-full p-2 md:p-4">
                  <div className="carta-sheet-inner border border-[#782F35] p-6 md:p-8 relative flex flex-col">
                    <CornerFlourishes variant="page" />

                    <SheetHeader
                      badgeText={`Hoja III de ${totalRoman}`}
                      subtitle="Un momento dulce para disfrutar."
                    />

                    <div data-pdf-body="true" className="carta-sheet-body flex-1 flex flex-col">
                      {/* Top Section: Postres + Photo */}
                      <section className="carta-combos-section mb-8">
                        <SectionHeader title="POSTRES" iconKey="postres" />

                        <div className="carta-print-grid-2 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                          <div
                            className={
                              hasPostresPhoto
                                ? 'lg:col-span-7 carta-print-col-7'
                                : 'lg:col-span-12 col-span-12'
                            }
                          >
                            {sections.postres.length > 0 ? (
                              showSectionList(sections.postres, rowEditable)
                            ) : (
                              <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                                Sin productos disponibles en esta sección.
                              </p>
                            )}
                          </div>

                          {hasPostresPhoto && (
                            <div className="lg:col-span-5 carta-print-col-5">
                              <StrategicPhoto
                                candidates={photoCandidates.postres}
                                currentIndex={photoIndexBySlot.postres}
                                caption="Postres y copas heladas preparados al instante"
                                alt="Postre clásico con helado y crema de Pastelería Hijitos"
                                heightClass="h-52"
                                photoClass="carta-photo-img-postres"
                                onNext={() => cyclePhoto('postres')}
                                onHideSlot={() => hidePhotoSlot('postres')}
                              />
                            </div>
                          )}
                        </div>
                      </section>

                      <OrnamentalDivider variant="three-dots" className="carta-divider-pdf my-8" />

                      {/* Lower Two-Column Body: Helados + QR | Bebidas y Cafetería */}
                      <div className="carta-print-grid-2 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        <div className="lg:col-span-5 carta-print-col-5 carta-col-stack flex flex-col gap-6">
                          <section className="carta-box-beige rounded p-6">
                            <SectionHeader title="HELADOS" iconKey="helados" />
                            {sections.helados.length > 0 ? (
                              showSectionList(sections.helados, rowEditable)
                            ) : (
                              <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                                Sin productos disponibles en esta sección.
                              </p>
                            )}
                          </section>

                          <aside className="border-2 border-[#B69A62] bg-[#F3E8D0] rounded p-5 text-center flex flex-col items-center gap-3">
                            <h3 className="carta-font-cinzel text-[18px] leading-[24px] tracking-[1.2px] font-bold text-[#782F35] uppercase">
                              Carta Digital
                            </h3>
                            <div className="bg-white p-2 rounded-sm border border-[#B69A62]">
                              <img
                                src={toSameOriginImageUrl(DIGITAL_MENU_QR_URL)}
                                alt="Código QR Carta Digital Pastelería Hijitos"
                                className="w-36 h-36 object-contain"
                              />
                            </div>
                            <p className="carta-font-lora text-[13px] leading-[18px] text-[#252321]">
                              Escanea para ver fotos de nuestros platos y la pastelería del día.
                            </p>
                            <p className="carta-font-lora text-[12px] font-semibold text-[#782F35]">
                              pasteleriahijitos.cl/sucursal
                            </p>
                          </aside>
                        </div>

                        <section className="lg:col-span-7 carta-print-col-7">
                          <SectionHeader title="BEBIDAS Y CAFETERÍA" iconKey="bebidas" />
                          {sections.bebidas.length > 0 ? (
                            showSectionList(sections.bebidas, rowEditable)
                          ) : (
                            <p className="carta-font-lora text-[14px] italic text-[#4D4635]">
                              Sin productos disponibles en esta sección.
                            </p>
                          )}
                        </section>
                      </div>
                    </div>

                    <SheetFooter pageNumber={3} totalPages={totalMenuPages} editMode={rowEditable} />
                  </div>
                </article>
              )}

              {/* ==================== HOJA IV: OTRAS CATEGORÍAS (SI EXISTEN) ==================== */}
              {hasExtraSheet && showSheet('hoja-4') && (
                <article data-pdf-sheet={pdfAttr} className="carta-sheet w-full p-2 md:p-4">
                  <div className="carta-sheet-inner border border-[#782F35] p-6 md:p-8 relative flex flex-col">
                    <CornerFlourishes variant="page" />

                    <SheetHeader
                      badgeText={`Hoja IV de ${totalRoman}`}
                      subtitle="Otras especialidades y preparaciones de la casa."
                    />

                    <div data-pdf-body="true" className="carta-sheet-body flex-1 flex flex-col">
                      <div className="carta-print-grid-2 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {extraCategories.map((group, idx) => (
                          <section
                            key={group.name}
                            className={`lg:col-span-6 carta-print-col-6 ${
                              idx % 2 === 0
                                ? 'lg:pr-6 lg:border-r lg:border-[#B69A62] carta-print-col-divider'
                                : ''
                            }`}
                          >
                            <SectionHeader title={group.name.toUpperCase()} iconKey="otros" />
                            {showSectionList(group.items, rowEditable)}
                          </section>
                        ))}
                      </div>
                    </div>

                    <SheetFooter pageNumber={4} totalPages={totalMenuPages} editMode={rowEditable} />
                  </div>
                </article>
              )}
            </>
          );
        };

        return (
          <>
            <div className="carta-sheets-stack max-w-5xl mx-auto px-4 md:px-6 pt-6 flex flex-col gap-10">
              {baseProducts.length === 0 ? (
                <div className="carta-sheet p-8 text-center">
                  <p className="carta-font-playfair text-[22px] text-[#782F35] font-bold">
                    No se encontraron productos en Cloudflare D1
                  </p>
                  <p className="carta-font-lora text-[15px] text-[#4D4635] mt-2">
                    Verifica que la base de datos tenga productos cargados o agrega productos desde el panel de ventas.
                  </p>
                </div>
              ) : (
                renderSheets(false)
              )}
            </div>

            {isGeneratingPdf && baseProducts.length > 0 && (
              <div
                ref={pdfStageRef}
                data-paper-format={paperFormat}
                aria-hidden="true"
                className="carta-pdf-stage flex flex-col gap-10"
              >
                {renderSheets(true)}
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
}
