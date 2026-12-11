'use client'

import { useEffect, useRef, useState } from 'react'
import { SectionState } from '@/components/ui/SectionState'
import { getBots, getIdentities } from '@/lib/api/client'
import { formatNumber } from '@/lib/format'
import { useRemote } from '@/lib/hooks/useRemote'
import { SectionShell } from './SectionShell'

const COUNT_MS = 900

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Counts up once when scrolled into view. Screen readers get the final value only.
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return
    let raf = 0
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      const start = performance.now()
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / COUNT_MS)
        setShown(Math.round(value * (1 - (1 - p) ** 3)))
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [value])

  return (
    <span ref={ref}>
      <span className="sr-only">{formatNumber(value)}</span>
      <span aria-hidden="true">{formatNumber(shown ?? value)}</span>
    </span>
  )
}

function Skeleton() {
  return (
    <div role="status" aria-label="Memuat statistik" className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface-2 motion-reduce:animate-none" />
      ))}
    </div>
  )
}

export function Stats() {
  const bots = useRemote(getBots)
  const ids = useRemote(getIdentities)

  const loading = bots.state === 'loading' || ids.state === 'loading'
  const failed = bots.state === 'error' || ids.state === 'error'
  const ready = bots.state === 'success' && ids.state === 'success' && bots.data && ids.data

  let body: React.ReactNode
  if (failed) {
    body = (
      <SectionState
        state="error"
        errorText="Statistik belum bisa dimuat"
        onRetry={() => {
          bots.reload()
          ids.reload()
        }}
      />
    )
  } else if (loading || !ready) {
    body = <Skeleton />
  } else {
    const items: { label: string; node: React.ReactNode }[] = [
      { label: 'Total pengguna', node: <CountUp value={ids.data!.total} /> },
      { label: 'Chat pribadi', node: <CountUp value={ids.data!.personal} /> },
      { label: 'Grup', node: <CountUp value={ids.data!.group} /> },
    ]
    if (bots.data!.version) items.push({ label: 'Versi bot', node: bots.data!.version })
    body = (
      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
        {items.map((it, i) => (
          <div key={it.label} className={i === 0 ? 'col-span-2 md:col-span-1' : ''}>
            {/* The version is text, not a count, and can be long (2.10.3, 0.0.0-mock): smaller so it stays on one line. */}
            <dd
              className={`font-mono font-medium tracking-tight ${
                it.label === 'Versi bot' ? 'text-3xl md:whitespace-nowrap md:text-2xl lg:text-3xl xl:text-4xl' : 'text-4xl sm:text-5xl'
              }`}
            >
              {it.node}
            </dd>
            <dt className="mt-1 text-sm text-muted">{it.label}</dt>
          </div>
        ))}
      </dl>
    )
  }

  return (
    <SectionShell id="statistik" label="Statistik" title="SuikaBot dalam angka" className="py-14 md:py-20">
      {body}
    </SectionShell>
  )
}
