'use client'

import Link from 'next/link'
import { useEffect, useId, useRef } from 'react'
import type { RefObject } from 'react'
import { links } from '@/lib/links'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'

export type NoBotReason = 'no_bot' | 'error'

const copy = {
  no_bot: {
    title: 'Semua nomor SuikaBot sedang tidak aktif',
    body: 'Coba lagi beberapa saat lagi. Kamu bisa cek nomor yang aktif di halaman status, atau ikuti Channel WhatsApp untuk kabar terbaru.',
  },
  error: {
    title: 'Status nomor belum bisa dicek',
    body: 'Data nomor belum termuat, jadi belum bisa dipastikan nomor mana yang aktif. Coba lagi sebentar lagi, atau cek halaman status dan Channel WhatsApp.',
  },
} as const

type Props = {
  open: boolean
  reason: NoBotReason
  onClose: () => void
  returnFocusRef: RefObject<HTMLElement | null>
}

export function NoBotDialog({ open, reason, onClose, returnFocusRef }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const wasOpen = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
    if (open) wasOpen.current = true
    else if (wasOpen.current) {
      wasOpen.current = false
      returnFocusRef.current?.focus()
    }
  }, [open, returnFocusRef])

  const { title, body } = copy[reason]

  return (
    <dialog
      data-lenis-prevent
      ref={ref}
      aria-labelledby={titleId}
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
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-line bg-surface p-0 text-text shadow-xl backdrop:bg-text/40"
    >
      <div className="p-6">
        <h2 id={titleId} className="text-xl font-medium">
          {title}
        </h2>
        <p className="mt-2 text-muted">{body}</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/status/"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-lime px-5 font-medium text-ink"
          >
            Lihat halaman status
          </Link>
          <a
            href={links.channel}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line px-5 font-medium text-green-text"
          >
            <WhatsAppIcon />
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
      </div>
    </dialog>
  )
}
