import type { Metadata } from 'next';
import { Playfair_Display, Cinzel_Decorative, Lora } from 'next/font/google';
import '@/styles/cartaimprimir.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-carta-playfair',
});

const cinzel = Cinzel_Decorative({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-carta-cinzel',
});

const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-carta-lora',
});

export const metadata: Metadata = {
  title: 'Carta Imprimible | Pastelería Hijitos',
};

export default function CartaImprimirLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${playfair.variable} ${cinzel.variable} ${lora.variable} carta-vintage-root`}
    >
      {children}
    </div>
  );
}
