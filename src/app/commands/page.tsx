import type { Metadata } from 'next'
import { CommandsExplorer } from '@/components/commands/CommandsExplorer'
import { getSnapshot } from '@/lib/commands-snapshot'

export const metadata: Metadata = {
  title: 'Daftar Command',
  description: 'Semua perintah SuikaBot: stiker, downloader, dan lainnya, lengkap dengan cara pakai.',
  alternates: { canonical: '/commands/' },
}

export default function CommandsPage() {
  const data = getSnapshot()
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <h1 className="mb-2 text-3xl font-medium tracking-tight sm:text-4xl">Daftar command</h1>
      <p className="mb-8 max-w-2xl text-muted">
        Cari perintah SuikaBot, buka detailnya, lalu salin atau coba langsung di WhatsApp.
      </p>
      <CommandsExplorer initial={data} />
    </div>
  )
}
