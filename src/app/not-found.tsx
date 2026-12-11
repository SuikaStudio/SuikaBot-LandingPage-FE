import type { Metadata } from 'next'
import Link from 'next/link'
import { ChatCta } from '@/components/cta/ChatCta'

export const metadata: Metadata = {
  title: 'Halaman tidak ditemukan',
}

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start gap-4 px-4 py-16 sm:px-6 md:py-24">
      <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">Halaman tidak ditemukan</h1>
      <p className="text-muted">Mungkin link-nya sudah berubah. Coba mulai dari beranda.</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full border border-line px-7 text-base font-medium text-text hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-text"
        >
          Ke beranda
        </Link>
        <ChatCta location="404" variant="primary" />
      </div>
    </div>
  )
}
