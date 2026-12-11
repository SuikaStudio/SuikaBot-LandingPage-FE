'use client'

import { useId } from 'react'
import { getBots } from '@/lib/api/client'
import type { Bot } from '@/lib/api/types'
import { botState, maskPhone, toWaNumber, waLink, type BotState } from '@/lib/bots'
import { useRemote } from '@/lib/hooks/useRemote'
import { links } from '@/lib/links'
import { track } from '@/lib/track'
import { SectionState } from '@/components/ui/SectionState'

const STATE_LABEL: Record<BotState, string> = {
  online: 'Online',
  offline: 'Offline',
  banned: 'Banned',
  backup: 'Backup',
}

const STATE_DOT: Record<BotState, string> = {
  online: 'text-green',
  offline: 'text-muted',
  banned: 'text-red',
  backup: 'text-yellow',
}

function StateIcon({ state }: { state: BotState }) {
  const common = { width: 16, height: 16, viewBox: '0 0 16 16', 'aria-hidden': true, className: `shrink-0 ${STATE_DOT[state]}` } as const
  if (state === 'online') {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="6" fill="currentColor" />
        <path d="M5 8.2l2 2 4-4" stroke="#1b240f" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  if (state === 'offline') {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    )
  }
  if (state === 'banned') {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="6" fill="currentColor" />
        <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#1b240f" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <rect x="2.5" y="2.5" width="11" height="11" rx="2.5" fill="currentColor" />
      <path d="M5.5 8h5" stroke="#1b240f" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function BotCard({ bot, isMain }: { bot: Bot; isMain: boolean }) {
  const nameId = useId()
  const state = botState(bot)
  const showReason = bot.reason !== null && bot.reason.trim() !== '' && bot.reason.trim() !== '-'
  return (
    <li aria-labelledby={nameId} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 id={nameId} className="text-lg font-medium">
          {bot.name}
        </h3>
        {isMain ? (
          <span className="rounded-full bg-surface-2 px-3 py-1 font-mono text-xs text-green-text">Nomor utama</span>
        ) : null}
      </div>
      <p className="inline-flex items-center gap-2 font-medium text-text">
        <StateIcon state={state} />
        <span>{STATE_LABEL[state]}</span>
      </p>
      {showReason ? <p className="text-sm text-muted">Alasan: {bot.reason}</p> : null}
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-muted">Nomor</dt>
        <dd className="font-mono">{maskPhone(bot.bot_id)}</dd>
        {bot.version ? (
          <>
            <dt className="text-muted">Versi</dt>
            <dd className="font-mono">{bot.version}</dd>
          </>
        ) : null}
      </dl>
      {state === 'online' ? (
        <a
          href={waLink(bot.bot_id, '.menu')}
          target="_blank"
          rel="noopener"
          onClick={() => track('status_chat_click', { bot: maskPhone(bot.bot_id) })}
          className="mt-1 inline-flex min-h-11 items-center justify-center rounded-full bg-lime px-5 font-medium text-text hover:brightness-95"
        >
          Chat<span className="sr-only"> {bot.name} di WhatsApp</span>
        </a>
      ) : null}
    </li>
  )
}

export function StatusBoard() {
  const { state, data, reload, loadedAt, error } = useRemote(getBots, {
    isEmpty: (d) => d.list.length === 0,
    refreshMs: 60000,
  })

  const activeId = data?.active ? toWaNumber(data.active.bot_id) : null
  const time = loadedAt ? `${pad(loadedAt.getHours())}.${pad(loadedAt.getMinutes())}` : null

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
        {data?.version ? <p>Versi bot: <span className="font-mono text-text">{data.version}</span></p> : null}
        {time ? <p>Diperbarui pukul {time}</p> : null}
        {error && data ? (
          <p role="status" aria-live="polite" className="text-text">
            Gagal memperbarui, menampilkan data terakhir.
          </p>
        ) : null}
        <button
          type="button"
          onClick={reload}
          className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 font-medium text-green-text hover:bg-surface-2"
        >
          Muat ulang
        </button>
      </div>

      {state === 'success' && data ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.list.map((bot) => (
            <BotCard key={bot.bot_id} bot={bot} isMain={activeId !== null && toWaNumber(bot.bot_id) === activeId} />
          ))}
        </ul>
      ) : state === 'error' ? (
        <div>
          <SectionState state="error" errorText="Status nomor belum bisa dimuat." onRetry={reload} />
          <p className="mt-4 text-sm text-muted">
            Kabar terbaru ada di{' '}
            <a href={links.channel} target="_blank" rel="noopener" className="font-medium text-green-text underline underline-offset-2">
              Channel SuikaBot
            </a>
            .
          </p>
        </div>
      ) : (
        <SectionState state={state === 'empty' ? 'empty' : 'loading'} emptyText="Belum ada nomor SuikaBot yang terdaftar." />
      )}
    </div>
  )
}
