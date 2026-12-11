'use client'

import Image from 'next/image'
import { useState } from 'react'
import { OpenChatButton } from '@/components/cta/OpenChatButton'
import { SectionState } from '@/components/ui/SectionState'
import { getTraktir } from '@/lib/api/client'
import type { TraktirEntry } from '@/lib/api/types'
import { formatRupiah } from '@/lib/format'
import { useRemote } from '@/lib/hooks/useRemote'

// Exact command name is still unconfirmed with the owner (.traktir or .donate).
export const TRAKTIR_COMMAND = '.traktir'

function TraktirButton() {
  return <OpenChatButton text={TRAKTIR_COMMAND} label="Traktir SuikaBot" location="traktir" />
}

// Podium order on wide screens is 2, 1, 3 so the winner stands in the middle.
const podiumStyle: Record<number, { order: string; medal: string; card: string; step: string; tone: string }> = {
  1: {
    order: 'sm:order-2',
    medal: 'bg-yellow text-ink',
    card: 'border-yellow/60 bg-yellow/[0.12] shadow-[0_0_60px_-20px_rgba(244,200,80,0.55)]',
    step: 'h-32',
    tone: '#f2c94c',
  },
  2: { order: 'sm:order-1', medal: 'bg-[#dfe3d4] text-ink', card: 'border-[#dfe3d4]/35 bg-white/[0.06]', step: 'h-24', tone: '#dfe3d4' },
  3: { order: 'sm:order-3', medal: 'bg-[#d39a5c] text-ink', card: 'border-[#d39a5c]/40 bg-white/[0.06]', step: 'h-16', tone: '#d39a5c' },
}

// The block each top-three card stands on: a lit top edge, a front face in the medal's colour and the rank on it.
function Step({ rank }: { rank: number }) {
  const st = podiumStyle[rank]
  return (
    <div
      aria-hidden="true"
      className={`relative hidden overflow-hidden rounded-b-lg border border-t-0 sm:grid sm:place-items-center ${st.step}`}
      style={{
        borderColor: `${st.tone}55`,
        background: `linear-gradient(180deg, ${st.tone}59 0%, ${st.tone}26 55%, ${st.tone}12 100%)`,
      }}
    >
      <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: st.tone, opacity: 0.85 }} />
      <span className="font-mono text-4xl font-bold leading-none lg:text-5xl" style={{ color: st.tone, opacity: 0.75 }}>
        {rank}
      </span>
    </div>
  )
}

const RANKS = 10

// Stand-in until the backend sends a WhatsApp profile photo: the name's initial on the site's colours.
export function avatarPlaceholder(name: string): string {
  const initial = name.trim().charAt(0).toUpperCase() || '?'
  return `https://placehold.co/96x96/1a2112/b8d672/png?text=${encodeURIComponent(initial)}`
}

function Avatar({ entry, className }: { entry: TraktirEntry; className: string }) {
  const fallback = avatarPlaceholder(entry.name)
  // WhatsApp photo links can expire, so a failed load swaps to the placeholder instead of a broken image.
  const [src, setSrc] = useState(entry.avatar_url || fallback)
  return (
    <Image
      src={src}
      onError={() => setSrc(fallback)}
      width={96}
      height={96}
      alt=""
      unoptimized
      className={`shrink-0 rounded-full border border-white/15 bg-surface-2 object-cover ${className}`}
    />
  )
}
const bar = 'block rounded-full bg-white/15'

// A slot is one leaderboard position: a real entry, a loading skeleton, or still open (nobody holds that rank yet).
type Slot = { rank: number; entry: TraktirEntry | null }

function slotsFrom(items: TraktirEntry[]): Slot[] {
  const byRank = new Map(items.map((e) => [e.rank, e]))
  return Array.from({ length: RANKS }, (_, i) => ({ rank: i + 1, entry: byRank.get(i + 1) ?? null }))
}

function OpenLabel({ loading }: { loading: boolean }) {
  return loading ? <span className="sr-only">Memuat</span> : <span className="block shrink-0 whitespace-nowrap text-sm text-muted">Belum ada</span>
}

function Crown() {
  return (
    <svg
      data-testid="traktir-crown"
      viewBox="0 0 32 24"
      aria-hidden="true"
      className="absolute -top-4 left-1/2 z-10 h-5 w-7 -translate-x-1/2 -rotate-12 drop-shadow-[0_2px_6px_rgba(244,200,80,0.6)] sm:-top-6 sm:h-7 sm:w-9"
    >
      <path d="M3 8l6.5 5L16 3l6.5 10L29 8l-2.5 13h-21z" fill="#f2c94c" stroke="#1b240f" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="3" cy="8" r="2" fill="#f2c94c" stroke="#1b240f" strokeWidth="1.2" />
      <circle cx="16" cy="3" r="2" fill="#f2c94c" stroke="#1b240f" strokeWidth="1.2" />
      <circle cx="29" cy="8" r="2" fill="#f2c94c" stroke="#1b240f" strokeWidth="1.2" />
    </svg>
  )
}

function Podium({ slots, loading }: { slots: Slot[]; loading: boolean }) {
  return (
    <ol
      data-testid="traktir-podium"
      // On wide screens the blocks stand on a soft floor shadow so they read as one podium.
      className="relative grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[repeat(3,minmax(0,1fr))] sm:items-end sm:gap-2 sm:after:pointer-events-none sm:after:absolute sm:after:inset-x-[-4%] sm:after:-bottom-4 sm:after:h-8 sm:after:bg-[radial-gradient(closest-side,rgba(0,0,0,0.45),transparent)] sm:after:content-['']"
    >
      {slots.map(({ rank, entry: e }) => {
        const st = podiumStyle[rank]
        return (
          <li key={rank} data-slot={e ? 'filled' : loading ? 'loading' : 'open'} className={`flex min-w-0 flex-col ${st.order}`}>
            <div
              className={`flex items-center gap-4 rounded-2xl border p-4 sm:block sm:rounded-b-none sm:border-b-0 sm:p-5 sm:text-center ${
                e ? st.card : 'border-dashed border-white/20 bg-white/[0.04]'
              }`}
            >
              <span className="relative block shrink-0 sm:mx-auto sm:w-fit">
                {e && rank === 1 ? <Crown /> : null}
                {e ? (
                  <Avatar entry={e} className="size-14 sm:size-20" />
                ) : (
                  <span className={`block size-14 rounded-full bg-white/10 sm:size-20 ${loading ? 'animate-pulse' : ''}`} />
                )}
                <span
                  className={`absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-full border-2 border-[#0b1a12] font-mono text-sm font-medium ${
                    e ? st.medal : 'bg-white/20 text-text'
                  }`}
                >
                  {rank}
                </span>
              </span>
              {e ? (
                <span className="block min-w-0 flex-1">
                  <span className="block truncate text-lg font-medium sm:mt-3">{e.name}</span>
                  <span className="block font-mono text-lg font-medium sm:text-xl">{formatRupiah(e.total_amount)}</span>
                  <span className="block text-sm text-muted sm:mt-1">{e.count}x traktir</span>
                </span>
              ) : (
                <span className={`flex min-w-0 flex-1 flex-col gap-2 sm:mt-4 sm:items-center ${loading ? 'animate-pulse' : ''}`}>
                  <span className={`${bar} h-4 w-full max-w-28`} />
                  <span className={`${bar} h-4 w-3/4 max-w-20`} />
                  <OpenLabel loading={loading} />
                </span>
              )}
            </div>
            <Step rank={rank} />
          </li>
        )
      })}
    </ol>
  )
}

function Board({ items, loading = false }: { items: TraktirEntry[]; loading?: boolean }) {
  const slots = slotsFrom(items)
  return (
    <div aria-busy={loading || undefined}>
      <Podium slots={slots.slice(0, 3)} loading={loading} />
      <ol data-testid="traktir-list" start={4} className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(2,minmax(0,1fr))]">
        {slots.slice(3).map(({ rank, entry: e }) => (
          <li
            key={rank}
            data-slot={e ? 'filled' : loading ? 'loading' : 'open'}
            className={`flex min-w-0 items-center gap-3 rounded-2xl border p-3.5 sm:gap-4 sm:p-4 ${
              e ? 'border-white/10 bg-white/[0.06]' : 'border-dashed border-white/15 bg-white/[0.03]'
            }`}
          >
            <span className={`w-6 shrink-0 text-center font-mono text-sm ${e ? '' : 'text-muted'}`}>{rank}</span>
            {e ? (
              <Avatar entry={e} className="size-11" />
            ) : (
              <span className={`block size-11 shrink-0 rounded-full bg-white/10 ${loading ? 'animate-pulse' : ''}`} />
            )}
            {e ? (
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{e.name}</span>
                <span className="block truncate text-sm text-muted">
                  {formatRupiah(e.total_amount)} · {e.count}x traktir
                </span>
              </span>
            ) : (
              <span className={`flex min-w-0 flex-1 items-center justify-between gap-3 ${loading ? 'animate-pulse' : ''}`}>
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className={`${bar} h-3.5 w-full max-w-28`} />
                  <span className={`${bar} h-3 w-3/4 max-w-20`} />
                </span>
                <OpenLabel loading={loading} />
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function TraktirLeaderboard() {
  const { state, data, reload } = useRemote(() => getTraktir(10), { isEmpty: (d) => d.items.length === 0 })

  let body: React.ReactNode
  if (state === 'success' && data) {
    body = <Board items={data.items} />
  } else if (state === 'empty') {
    body = (
      <>
        <p className="mx-auto mb-8 max-w-prose text-center text-lg">Belum ada traktir yang tercatat. Mau jadi yang pertama?</p>
        <Board items={[]} />
      </>
    )
  } else if (state === 'error') {
    body = <SectionState state="error" errorText="Leaderboard belum bisa dimuat." onRetry={reload} />
  } else {
    body = (
      <>
        <p role="status" className="sr-only">
          Memuat leaderboard
        </p>
        <Board items={[]} loading />
      </>
    )
  }

  return (
    <section id="traktir" aria-labelledby="traktir-title" data-theme="dark" className="traktir-ground relative overflow-clip text-text">
      {/* One pinned background behind the intro and the board, so the grown card and the board share the same ground. */}
      <div aria-hidden="true" className="traktir-bg sticky top-16 -mb-[calc(100svh-4rem)] h-[calc(100svh-4rem)] overflow-hidden">
        <div className="traktir-card traktir-atmos absolute inset-0" />
      </div>
      <div className="traktir-stage relative">
        <div className="traktir-sticky relative grid place-items-center">
          <p aria-hidden="true" className="traktir-title px-4 text-center text-5xl font-medium tracking-tight sm:text-7xl md:text-8xl">
            Traktir SuikaBot.
          </p>
          <p aria-hidden="true" className="traktir-hint absolute bottom-8 font-mono text-xs uppercase tracking-[0.12em] text-muted">
            Gulir ke bawah
          </p>
        </div>
      </div>
      <div className="traktir-board relative">
        <div className="mx-auto max-w-4xl px-4 pb-20 pt-6 sm:px-6 md:pb-28">
          <p className="mb-2 text-center font-mono text-xs uppercase tracking-[0.06em] text-green-text">Traktir</p>
          <h2 id="traktir-title" className="text-center text-4xl font-medium tracking-tight sm:text-5xl">
            10 penyumbang teratas
          </h2>
          <p className="mx-auto mb-10 mt-4 max-w-md text-center text-muted">
            Ketik {TRAKTIR_COMMAND}, bayar lewat Midtrans, dan namamu masuk papan ini setelah pembayaran berhasil.
          </p>
          {body}
          <div className="mt-10 flex justify-center">
            <TraktirButton />
          </div>
        </div>
      </div>
    </section>
  )
}
