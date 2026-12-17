import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getPrintableMenuData } from '@/app/actions/carta-imprimir';
import CartaImprimirClient from '@/components/cartaimprimir/CartaImprimirClient';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

export default async function CartaImprimirPage() {
  const session = await getSession();
  if (!session) {
    redirect('/ventas/login');
  }

  const { products, categories } = await getPrintableMenuData();

  return <CartaImprimirClient initialProducts={products} categories={categories} />;
}
