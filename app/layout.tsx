import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, DM_Sans, Instrument_Serif } from 'next/font/google';
import { bio } from '@/lib/data';
import './globals.css';

// next/font downloads these at build time and serves them from this site, so
// visitors' browsers never contact Google.
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
  axes: ['opsz', 'wdth'],
});

const body = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
  style: ['normal', 'italic'],
  axes: ['opsz'],
});

const figure = Instrument_Serif({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-figure',
  weight: '400',
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  metadataBase: new URL(bio.seo.siteUrl),
  title: { default: bio.seo.title, template: `%s · ${bio.name}` },
  description: bio.seo.description,
  applicationName: bio.name,
  authors: [{ name: bio.name }],
  creator: bio.name,
  keywords: bio.seo.keywords,
  openGraph: {
    title: bio.seo.title,
    description: bio.seo.description,
    url: bio.seo.siteUrl,
    siteName: bio.name,
    type: 'website',
    locale: 'en_GB',
  },
  twitter: {
    card: 'summary_large_image',
    title: bio.seo.title,
    description: bio.seo.description,
  },
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = {
  themeColor: '#FFFDF8',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${figure.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
