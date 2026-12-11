import type { Metadata } from 'next'
import { StatusBoard } from '@/components/status/StatusBoard'

export const metadata: Metadata = {
  title: 'Status Nomor',
  description: 'Cek nomor SuikaBot yang sedang aktif, versi bot, dan status setiap nomor.',
  alternates: { canonical: '/status/' },
}

export default function StatusPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <h1 className="mb-2 text-3xl font-medium tracking-tight sm:text-4xl">Status nomor</h1>
      <p className="mb-8 max-w-2xl text-muted">
        Daftar nomor SuikaBot beserta statusnya. Data diperbarui otomatis tiap 60 detik saat tab terlihat.
      </p>
      <StatusBoard />
    </div>
  )
}
