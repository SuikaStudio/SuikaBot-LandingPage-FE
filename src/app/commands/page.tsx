import type { Metadata } from 'next'
import Image from 'next/image'
import { CommandsExplorer } from '@/components/commands/CommandsExplorer'
import { getSnapshot } from '@/lib/commands-snapshot'
import { logo } from '@/lib/brand'
import { openGraphFor } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Daftar Command',
  description: 'Semua perintah SuikaBot: stiker, downloader, dan lainnya, lengkap dengan cara pakai.',
  alternates: { canonical: '/commands/' },
  openGraph: openGraphFor('/commands/'),
}

export default function CommandsPage() {
  const data = getSnapshot()
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-text/15 bg-surface-2 p-6 md:p-10">
        <div aria-hidden="true" className="status-glow pointer-events-none absolute inset-0" />
        <div className="relative flex items-center gap-6">
          <div className="flex-1">
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.06em] text-green-text">Commands</p>
            <h1 className="mb-2 text-4xl font-medium tracking-tight sm:text-5xl">Daftar command</h1>
            <p className="max-w-xl text-muted">
              Cari perintah SuikaBot, buka detailnya, lalu salin atau coba langsung di WhatsApp.
            </p>
          </div>
          <Image
            src={logo.logogramCalm.src}
            width={logo.logogramCalm.width}
            height={logo.logogramCalm.height}
            alt=""
            priority
            className="status-mascot hidden w-32 object-contain drop-shadow-[0_20px_24px_rgba(0,0,0,0.3)] md:block"
          />
        </div>
      </div>
      <CommandsExplorer initial={data} />
    </div>
  )
}
