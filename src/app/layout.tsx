import type { Metadata } from 'next';
import { Analytics } from '@/components/analytics/Analytics';
import { config } from '@/lib/config';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { openGraphFor } from '@/lib/seo';
import { themeInitScript } from '@/lib/theme';
import { GeistMono, GeistSans } from './fonts';
import 'lenis/dist/lenis.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: {
    template: '%s | SuikaBot',
    default: 'SuikaBot: Bot WhatsApp by Suika Studio',
  },
  openGraph: openGraphFor(),
  twitter: { card: 'summary_large_image' },
  ...(config.siteEnv !== 'production' ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Analytics />
        <SmoothScroll />
      </body>
    </html>
  );
}
