'use server';

import { getRequestContext } from '@cloudflare/next-on-pages';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/session';

export interface PrintableProduct {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria: string;
  categoria_id: number;
  imagen_url: string | null;
  disponible: number;
  stock: number;
  gestionar_stock: number;
  ingredientes: string | null;
  categoria_orden: number;
}

export interface PrintableCategory {
  id: number;
  nombre: string;
  orden: number;
  activa: number;
}

export interface PrintableProductUpdate {
  id: number;
  nombre: string;
  precio: number;
  ingredientes: string | null;
}

function getD1Database(): D1Database | null {
  try {
    const { env } = getRequestContext();
    if (env?.DB) return env.DB;
  } catch {
    // Fallback if getRequestContext is unavailable
  }
  const fallbackDb = (process.env as unknown as { DB?: D1Database }).DB;
  return fallbackDb ?? null;
}

/**
 * Fetches all products and categories from Cloudflare D1 for the printable menu editor.
 */
export async function getPrintableMenuData(): Promise<{
  products: PrintableProduct[];
  categories: PrintableCategory[];
}> {
  const session = await getSession();
  if (!session) {
    return { products: [], categories: [] };
  }

  const db = getD1Database();
  if (!db) {
    console.error('DB binding not found in getPrintableMenuData');
    return { products: [], categories: [] };
  }

  try {
    const productsQuery = `
      SELECT
        p.*,
        COALESCE(c.nombre, p.categoria, 'Otros') AS categoria,
        COALESCE(c.orden, 999) AS categoria_orden
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      ORDER BY COALESCE(c.orden, 999) ASC, p.nombre ASC
    `;

    const categoriesQuery = `
      SELECT id, nombre, orden, activa
      FROM categorias
      ORDER BY orden ASC
    `;

    const [{ results: products }, { results: categories }] = await Promise.all([
      db.prepare(productsQuery).all<PrintableProduct>(),
      db.prepare(categoriesQuery).all<PrintableCategory>(),
    ]);

    return {
      products: products ?? [],
      categories: categories ?? [],
    };
  } catch (error) {
    console.error('Error fetching printable menu data:', error);
    return { products: [], categories: [] };
  }
}

/**
 * Saves batch edits (name, price, ingredients) from the printable menu back to Cloudflare D1.
 */
export async function savePrintableMenuChanges(
  updates: PrintableProductUpdate[]
): Promise<{ success: boolean; updatedCount?: number; error?: string }> {
  const session = await getSession();
  if (!session) {
    return { success: false, error: 'Sesión expirada. Inicia sesión nuevamente.' };
  }

  if (!Array.isArray(updates) || updates.length === 0) {
    return { success: false, error: 'No hay cambios pendientes para guardar.' };
  }

  const normalizedUpdates: PrintableProductUpdate[] = [];
  for (const item of updates) {
    if (!Number.isInteger(item.id) || item.id <= 0) {
      return { success: false, error: 'Identificador de producto inválido.' };
    }

    const nombre = typeof item.nombre === 'string' ? item.nombre.trim() : '';
    if (!nombre) {
      return { success: false, error: `El nombre del producto #${item.id} no puede estar vacío.` };
    }

    const precio = Math.round(Number(item.precio));
    if (!Number.isFinite(precio) || precio < 0) {
      return { success: false, error: `El precio de "${nombre}" debe ser un número mayor o igual a 0.` };
    }

    const ingredientesRaw = typeof item.ingredientes === 'string' ? item.ingredientes.trim() : '';
    normalizedUpdates.push({
      id: item.id,
      nombre,
      precio,
      ingredientes: ingredientesRaw.length > 0 ? ingredientesRaw : null,
    });
  }

  const db = getD1Database();
  if (!db) {
    return { success: false, error: 'Base de datos D1 no disponible.' };
  }

  try {
    const stmt = db.prepare(
      'UPDATE productos SET nombre = ?, precio = ?, ingredientes = ? WHERE id = ?'
    );
    const statements = normalizedUpdates.map((item) =>
      stmt.bind(item.nombre, item.precio, item.ingredientes, item.id)
    );

    await db.batch(statements);

    revalidatePath('/ventas/cartaimprimir');
    revalidatePath('/ventas/productos');
    revalidatePath('/sucursal');
    revalidatePath('/sucursal/cartadigital');
    revalidatePath('/sucursal/cartaclasica');
    revalidatePath('/pasteleria');

    return { success: true, updatedCount: normalizedUpdates.length };
  } catch (error: unknown) {
    console.error('Error saving printable menu changes:', error);
    const message = error instanceof Error ? error.message : 'Error desconocido al guardar en D1.';
    return { success: false, error: message };
  }
}
