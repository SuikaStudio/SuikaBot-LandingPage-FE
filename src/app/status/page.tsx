import type { Metadata } from 'next'
import { StatusBoard } from '@/components/status/StatusBoard'
import { config } from '@/lib/config'
import { links } from '@/lib/links'
import { openGraphFor } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Status Nomor',
  description: 'Cek nomor SuikaBot yang aktif saat ini dan statusnya, lalu langsung chat dari sini.',
  alternates: { canonical: '/status/' },
  openGraph: openGraphFor('/status/'),
}

export default function StatusPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <StatusBoard
        intro={
          <>
            <p className="mb-2 font-mono text-xs uppercase tracking-[0.06em] text-green-text">Status</p>
            <h1 className="mb-2 text-4xl font-medium tracking-tight sm:text-5xl">Status nomor</h1>
            <p className="mb-6 max-w-xl text-muted">
              {config.apiUrl
                ? 'Daftar nomor SuikaBot beserta statusnya. Data diperbarui otomatis tiap 60 detik saat tab terlihat.'
                : 'Nomor SuikaBot yang aktif saat ini. Kalau nomornya berganti, daftar ini ikut diperbarui.'}
            </p>
          </>
        }
      />
      <div className="mt-10 rounded-3xl border border-text/15 bg-surface-2 p-6 md:p-8">
        <h2 className="text-xl font-medium">Nomornya berganti?</h2>
        <p className="mt-2 max-w-2xl text-muted">
          Nomor bot bisa diblokir WhatsApp sewaktu-waktu. Nomor pengganti dan kabar terbaru selalu diumumkan di{' '}
          <a href={links.channel} target="_blank" rel="noopener noreferrer" className="font-medium text-green-text underline underline-offset-2">
            Channel SuikaBot
          </a>
          .
        </p>
      </div>
    </div>
  )
}
