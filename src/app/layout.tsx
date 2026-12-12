import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/inter';
import './globals.css';
import { Header } from '@/components/layout/Header/Header';
import { Footer } from '@/components/layout/Footer/Footer';
import { PointerFocus } from '@/components/layout/PointerFocus/PointerFocus';
import { DesktopCursor } from '@/components/motion/DesktopCursor/DesktopCursor';
import { profile } from '@/content/profile';
import { isPreview, origin } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: origin,
  title: { default: 'Jimmy Cabuy — Front-end Developer in Brussels', template: '%s — Jimmy Cabuy' },
  description: profile.description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    locale: 'en_GB',
    siteName: profile.name,
    title: 'Jimmy Cabuy — Front-end Developer',
    description: profile.description,
    images: [{ url: '/social.png', width: 1200, height: 630, alt: 'Jimmy Cabuy · Front-end Developer' }],
  },
  twitter: { card: 'summary_large_image', images: ['/social.png'] },
  ...(isPreview ? { robots: { index: false, follow: false } } : {}),
};
export const viewport: Viewport = { themeColor: '#F8F7F4', colorScheme: 'light' };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PointerFocus />
        <DesktopCursor />
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <Header />
        <main id="content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
