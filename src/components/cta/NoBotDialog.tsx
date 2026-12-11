'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { links } from '@/lib/links'

export function NoBotDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={ref}
      aria-labelledby="nobot-title"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          onClose()
        }
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-surface p-6 text-text shadow-xl backdrop:bg-text/40"
    >
      <h2 id="nobot-title" className="text-xl font-medium">
        Semua nomor SuikaBot sedang tidak aktif
      </h2>
      <p className="mt-2 text-muted">
        Coba lagi beberapa saat lagi. Kamu bisa cek nomor yang aktif di halaman status, atau ikuti
        Channel WhatsApp untuk kabar terbaru.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/status/"
          onClick={onClose}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-lime px-5 font-medium text-text"
        >
          Lihat halaman status
        </Link>
        <a
          href={links.channel}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-5 font-medium text-green-text"
        >
          Channel WhatsApp
        </a>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="mt-4 inline-flex min-h-11 items-center px-2 text-sm text-muted underline"
      >
        Tutup
      </button>
    </dialog>
  )
}
