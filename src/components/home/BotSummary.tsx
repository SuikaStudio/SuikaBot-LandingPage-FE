'use client'

import Link from 'next/link'
import { BotAvatar } from '@/components/status/BotAvatar'
import { Reveal } from '@/components/ui/Reveal'
import { getBots } from '@/lib/api/client'
import type { Bot } from '@/lib/api/types'
import { botState, maskPhone, toWaNumber, waLink } from '@/lib/bots'
import { useRemote } from '@/lib/hooks/useRemote'
import { track } from '@/lib/track'

const SHOWN = 4

function OnlineRow({ bot, main }: { bot: Bot; main: boolean }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <BotAvatar state="online" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate font-medium">{bot.name}</span>
          {main ? <span className="rounded-full bg-lime px-2 py-0.5 font-mono text-[10px] uppercase text-ink">Utama</span> : null}
        </span>
        <span className="block font-mono text-sm text-muted">{maskPhone(bot.bot_id)}</span>
      </span>
      <a
        href={waLink(bot.bot_id, '.menu')}
        target="_blank"
        rel="noopener"
        onClick={() => track('status_chat_click', { bot: maskPhone(bot.bot_id), location: 'home' })}
        className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-lime px-4 text-sm font-medium text-ink hover:brightness-95"
      >
        Chat<span className="sr-only"> {bot.name} di WhatsApp</span>
      </a>
    </li>
  )
}

export function BotSummary() {
  const { state, data, reload } = useRemote(getBots)
  const online = data ? data.list.filter((b) => botState(b) === 'online') : []
  const activeId = data?.active ? toWaNumber(data.active.bot_id) : null
  // Main number first, then the rest in the order the API gives.
  const ordered = [...online].sort((a, b) => Number(toWaNumber(b.bot_id) === activeId) - Number(toWaNumber(a.bot_id) === activeId))

  let text: string | null = null
  if (state === 'success' && data) {
    text = online.length > 0 ? `${online.length} nomor online` : 'Belum ada nomor yang online'
  } else if (state === 'loading') {
    text = 'Memuat status nomor'
  } else if (state === 'error') {
    text = 'Status nomor belum bisa dimuat'
  }

  return (
    <section aria-label="Status nomor bot" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
      <Reveal>
        <div className="grid gap-8 rounded-3xl border border-text/15 bg-surface-2 p-6 md:grid-cols-[1fr_1.2fr] md:items-center md:p-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.06em] text-green-text">Nomor bot</p>
            {text ? (
              <p role={state === 'loading' ? 'status' : undefined} className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">
                {text}
              </p>
            ) : null}
            <p className="mt-3 max-w-md text-muted">
              Simpan lebih dari satu nomor. Kalau satu nomor kena blokir, nomor lain tetap bisa dipakai.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {state === 'error' ? (
                <button
                  type="button"
                  onClick={reload}
                  className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-line px-5 font-medium text-green-text"
                >
                  Coba lagi
                </button>
              ) : null}
              <Link
                href="/status"
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 font-medium text-green-text hover:bg-surface-2"
              >
                Lihat status semua nomor
              </Link>
            </div>
          </div>

          {state === 'success' && ordered.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-wa-line bg-wa-in">
              <p className="border-b border-wa-line bg-wa-head px-4 py-2.5 font-mono text-xs text-muted">Nomor yang sedang online</p>
              <ul className="divide-y divide-wa-line">
                {ordered.slice(0, SHOWN).map((b) => (
                  <OnlineRow key={b.bot_id} bot={b} main={toWaNumber(b.bot_id) === activeId} />
                ))}
              </ul>
              {ordered.length > SHOWN ? (
                <p className="border-t border-wa-line px-4 py-3 text-sm text-muted">
                  dan {ordered.length - SHOWN} nomor lain di halaman status
                </p>
              ) : null}
            </div>
          ) : state === 'loading' ? (
            <div aria-hidden="true" className="overflow-hidden rounded-2xl border border-line bg-surface">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex animate-pulse items-center gap-3 border-b border-line px-4 py-3 last:border-0">
                  <span className="size-11 rounded-full bg-surface-2" />
                  <span className="flex flex-1 flex-col gap-2">
                    <span className="h-3.5 w-32 rounded-full bg-surface-2" />
                    <span className="h-3 w-24 rounded-full bg-surface-2" />
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </Reveal>
    </section>
  )
}
