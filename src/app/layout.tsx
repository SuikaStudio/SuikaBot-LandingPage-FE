import type { Metadata } from 'next';
import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import { Analytics } from '@/components/analytics/Analytics';
import { config } from '@/lib/config';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: {
    template: '%s | SuikaBot',
    default: 'SuikaBot: Bot WhatsApp by Suika Studio',
  },
  openGraph: {
    type: 'website',
    siteName: 'SuikaBot',
    locale: 'id_ID',
  },
  twitter: { card: 'summary_large_image' },
  ...(config.siteEnv !== 'production' ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
