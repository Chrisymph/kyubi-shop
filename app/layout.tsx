import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque } from 'next/font/google';
import './globals.css';

const font = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Kyubi-Shop', template: '%s | Kyubi-Shop' },
  description: 'Choisissez vos produits, validez votre panier : la commande part sur WhatsApp et nous finalisons avec vous.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#F4F6F9',
  colorScheme: 'light',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
