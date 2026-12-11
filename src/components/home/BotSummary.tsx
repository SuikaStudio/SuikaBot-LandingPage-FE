'use client'

import Link from 'next/link'
import { getBots } from '@/lib/api/client'
import { botState } from '@/lib/bots'
import { useRemote } from '@/lib/hooks/useRemote'
import { Reveal } from '@/components/ui/Reveal'

export function BotSummary() {
  const { state, data, reload } = useRemote(getBots)
  let text: string | null = null
  if (state === 'success' && data) {
    const online = data.list.filter((b) => botState(b) === 'online').length
    text = online > 0 ? `${online} nomor online` : 'Belum ada nomor yang online'
  } else if (state === 'loading') {
    text = 'Memuat status nomor'
  } else if (state === 'error') {
    text = 'Status nomor belum bisa dimuat'
  }

  return (
    <section aria-label="Status nomor bot" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface-2 px-5 py-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-green-text">Nomor bot</p>
            {text ? (
              <p role={state === 'loading' ? 'status' : undefined} className="mt-1 text-lg font-medium">
                {text}
              </p>
            ) : null}
            {state === 'error' ? (
              <button
                type="button"
                onClick={reload}
                className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line px-5 font-medium text-green-text"
              >
                Coba lagi
              </button>
            ) : null}
          </div>
          <Link
            href="/status"
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 font-medium text-green-text hover:bg-surface-2"
          >
            Lihat status semua nomor
          </Link>
        </div>
      </Reveal>
    </section>
  )
}
