'use client'

import { OpenChatButton } from '@/components/cta/OpenChatButton'
import { SectionState } from '@/components/ui/SectionState'
import { getTraktir } from '@/lib/api/client'
import type { TraktirEntry } from '@/lib/api/types'
import { formatRupiah } from '@/lib/format'
import { useRemote } from '@/lib/hooks/useRemote'
import { SectionShell } from './SectionShell'

// Exact command name is still unconfirmed with the owner (.traktir or .donate).
export const TRAKTIR_COMMAND = '.traktir'

function TraktirButton() {
  return <OpenChatButton text={TRAKTIR_COMMAND} label="Traktir SuikaBot" location="traktir" />
}

function Board({ items }: { items: TraktirEntry[] }) {
  const sorted = [...items].sort((a, b) => a.rank - b.rank)
  const podium = sorted.slice(0, 3)
  const rest = sorted.slice(3, 10)
  return (
    <div>
      <ol data-testid="traktir-podium" className="grid gap-3 sm:grid-cols-3">
        {podium.map((e) => (
          <li
            key={e.rank}
            className={`rounded-2xl border p-5 ${
              e.rank === 1 ? 'border-yellow bg-yellow sm:-mt-2 sm:pb-8' : 'border-line bg-surface-2'
            }`}
          >
            <p className="font-mono text-xs uppercase text-text">Peringkat {e.rank}</p>
            <p className="mt-2 text-lg font-medium">{e.name}</p>
            <p className="font-mono text-xl font-medium">{formatRupiah(e.total_amount)}</p>
            <p className="mt-1 text-sm text-text">{e.count}x traktir</p>
          </li>
        ))}
      </ol>
      {rest.length > 0 ? (
        <ol data-testid="traktir-list" start={4} className="mt-4 divide-y divide-line rounded-2xl border border-line">
          {rest.map((e) => (
            <li key={e.rank} className="flex items-baseline gap-3 px-4 py-3">
              <span className="w-6 font-mono text-sm text-muted">{e.rank}</span>
              <span className="min-w-0 flex-1 truncate">{e.name}</span>
              <span className="font-mono text-sm">{formatRupiah(e.total_amount)}</span>
            </li>
          ))}
        </ol>
      ) : null}
      <div className="mt-6">
        <TraktirButton />
      </div>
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
      <div className="rounded-2xl border border-line bg-surface-2 p-6">
        <p className="mb-4 max-w-prose text-lg">
          Belum ada traktir yang tercatat. Mau jadi yang pertama? Traktir lewat perintah di SuikaBot.
        </p>
        <TraktirButton />
      </div>
    )
  } else if (state === 'error') {
    body = <SectionState state="error" errorText="Leaderboard belum bisa dimuat." onRetry={reload} />
  } else {
    body = <SectionState state="loading" />
  }

  return (
    <SectionShell id="traktir" label="Traktir" title="Penyumbang teratas" className="py-14 md:py-20">
      {body}
    </SectionShell>
  )
}
