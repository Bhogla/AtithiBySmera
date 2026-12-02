import type { Metadata } from 'next';
import './globals.css';
import { cormorant, openSans, plex } from './fonts';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingCta } from '@/components/layout/FloatingCta';
import { LenisProvider } from '@/components/motion/LenisProvider';
import { BRAND } from '@/data/site';
import { organizationLd } from '@/lib/schema';

export const metadata: Metadata = {
  // TODO(client): replace with the production domain
  metadataBase: new URL('https://example.com'),
  title: {
    default: `${BRAND.name} · Hotel room interiors, floor to ceiling`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    'Hotel room interiors brand from Dehradun. Supplies and installs everything a hotel room needs after construction, through one team.',
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png' }],
  },
  other: { 'format-detection': 'telephone=no' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${openSans.variable} ${plex.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd()) }}
        />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:bg-[var(--color-maroon-700)] focus:text-[var(--color-ivory)] focus:px-3 focus:py-2 focus:rounded z-[100]">
          Skip to content
        </a>
        <LenisProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <FloatingCta />
        </LenisProvider>
      </body>
    </html>
  );
}
