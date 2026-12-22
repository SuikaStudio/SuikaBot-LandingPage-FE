'use client'

import Image from 'next/image'
import { useId } from 'react'
import { logo } from '@/lib/brand'
import { getBots } from '@/lib/api/client'
import type { Bot } from '@/lib/api/types'
import { config } from '@/lib/config'
import { botState, maskPhone, toWaNumber, waLink, type BotState } from '@/lib/bots'
import { useRemote } from '@/lib/hooks/useRemote'
import { links } from '@/lib/links'
import { track } from '@/lib/track'
import { SectionState } from '@/components/ui/SectionState'
import { BotAvatar } from './BotAvatar'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'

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

const STATE_PILL: Record<BotState, string> = {
  online: 'bg-green/15',
  offline: 'bg-surface-2',
  banned: 'bg-red/15',
  backup: 'bg-yellow/15',
}

function BotCard({ bot, isMain }: { bot: Bot; isMain: boolean }) {
  const nameId = useId()
  const state = botState(bot)
  const showReason = bot.reason !== null && bot.reason.trim() !== '' && bot.reason.trim() !== '-'
  return (
    <li
      aria-labelledby={nameId}
      className={`flex flex-col gap-4 rounded-3xl border p-5 transition-transform duration-300 hover:-translate-y-1 ${
        isMain ? 'border-lime bg-lime/[0.08] shadow-[0_20px_50px_-30px_rgba(167,201,87,0.7)]' : 'border-text/15 bg-surface'
      }`}
    >
      <div className="flex items-start gap-3">
        <BotAvatar state={state} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 id={nameId} className="truncate text-lg font-medium">
            {bot.name}
          </h3>
          <p className="font-mono text-sm text-muted">{maskPhone(bot.bot_id)}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {isMain ? <span className="rounded-full bg-lime px-3 py-1 font-mono text-xs text-ink">Nomor utama</span> : null}
        <p className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium text-text ${STATE_PILL[state]}`}>
          <StateIcon state={state} />
          <span>{STATE_LABEL[state]}</span>
        </p>
        {bot.version ? <p className="rounded-full bg-surface-2 px-3 py-1 font-mono text-xs text-muted">v{bot.version}</p> : null}
      </div>
      {showReason ? <p className="text-sm text-muted">Alasan: {bot.reason}</p> : null}
      {state === 'online' ? (
        <a
          href={waLink(bot.bot_id, '.menu')}
          target="_blank"
          rel="noopener"
          onClick={() => track('status_chat_click', { bot: maskPhone(bot.bot_id) })}
          className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-lime px-5 font-medium text-ink hover:brightness-95"
        >
          <WhatsAppIcon />
          Chat<span className="sr-only"> {bot.name} di WhatsApp</span>
        </a>
      ) : null}
    </li>
  )
}

const ORDER: BotState[] = ['online', 'backup', 'offline', 'banned']
const BAR: Record<BotState, string> = { online: 'bg-green', backup: 'bg-yellow', offline: 'bg-text/25', banned: 'bg-red' }

function Summary({ list }: { list: Bot[] }) {
  const counts = ORDER.map((st) => ({ st, n: list.filter((b) => botState(b) === st).length }))
  const online = counts[0].n
  return (
    <div>
      <p className="text-2xl font-medium tracking-tight">
        {online} dari {list.length} nomor online
      </p>
      <div aria-hidden="true" className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-surface-2">
        {counts.map(({ st, n }) => (n ? <span key={st} className={BAR[st]} style={{ width: `${(n / list.length) * 100}%` }} /> : null))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        {counts.map(({ st, n }) => (
          <li key={st} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-2.5 rounded-full ${BAR[st]}`} />
            {STATE_LABEL[st]} {n}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StatusBoard({ intro }: { intro?: React.ReactNode }) {
  const { state, data, reload, loadedAt, error } = useRemote(getBots, {
    isEmpty: (d) => d.list.length === 0,
    // Without the API the list is fixed, so there is nothing to refresh.
    refreshMs: config.apiUrl ? 60000 : undefined,
  })
  const live = Boolean(config.apiUrl)

  const activeId = data?.active ? toWaNumber(data.active.bot_id) : null
  const time = loadedAt ? `${pad(loadedAt.getHours())}.${pad(loadedAt.getMinutes())}` : null

  return (
    <div>
      <div className="relative mb-10 grid items-center gap-8 overflow-hidden rounded-3xl border border-text/15 bg-surface-2 p-6 md:grid-cols-[1.4fr_1fr] md:p-10">
        <div aria-hidden="true" className="status-glow pointer-events-none absolute inset-0" />
        <div className="relative">
          {intro}
          {state === 'success' && data ? <Summary list={data.list} /> : null}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            {data?.version ? <p>Versi bot: <span className="font-mono text-text">{data.version}</span></p> : null}
            {live && time ? <p>Diperbarui pukul {time}</p> : null}
            {error && data ? (
              <p role="status" aria-live="polite" className="text-text">
                Gagal memperbarui, menampilkan data terakhir.
              </p>
            ) : null}
            {live ? (
              <button
                type="button"
                onClick={reload}
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 font-medium text-green-text hover:bg-surface-2"
              >
                Muat ulang
              </button>
            ) : null}
          </div>
        </div>
        <div aria-hidden="true" className="relative mx-auto hidden w-full max-w-[220px] md:block">
          <Image src={logo.logogramCalm.src} width={logo.logogramCalm.width} height={logo.logogramCalm.height} alt="" priority className="status-mascot w-full drop-shadow-[0_24px_30px_rgba(0,0,0,0.35)]" />
          {state === 'success' && data ? (
            <span className="absolute -left-10 -top-2 rounded-2xl rounded-bl-sm bg-wa-out px-3 py-2 text-sm shadow-lg">
              {data.list.filter((b) => botState(b) === 'online').length} nomor siap dipakai
            </span>
          ) : null}
        </div>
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
