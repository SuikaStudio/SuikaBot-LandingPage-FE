'use client'

import { useEffect, useRef, useState } from 'react'
import { OpenChatButton } from '@/components/cta/OpenChatButton'
import { SectionState } from '@/components/ui/SectionState'
import { getTestimonials } from '@/lib/api/client'
import type { Testimonial } from '@/lib/api/types'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'
import { useRemote } from '@/lib/hooks/useRemote'

const FEEDBACK_TEXT = 'Kirim .feedback di SuikaBot, pesan terpilih bisa tampil di sini.'
// Roughly how long one row takes to travel its own length, per card in it.
const SECONDS_PER_CARD = 7

// Card width follows the message length, so rows read like a sideways masonry wall.
function widthFor(message: string): string {
  if (message.length < 60) return 'w-56'
  if (message.length < 140) return 'w-72'
  return 'w-[22rem] sm:w-[26rem]'
}

// A few looks so the wall is not one card repeated. Picked from the id, so a card keeps its look between renders.
const looks = [
  { card: 'border-text/15 bg-surface', quote: 'text-green-text', meta: 'text-muted' },
  { card: 'border-lime bg-lime text-ink', quote: 'text-ink/60', meta: 'text-ink/70' },
  { card: 'border-wa-line bg-wa-out', quote: 'text-green-text', meta: 'text-muted' },
  { card: 'border-green-text/30 bg-green-text/[0.07]', quote: 'text-green-text', meta: 'text-muted' },
]
function lookFor(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return looks[h % looks.length]
}

function Card({ t, delay, tilt }: { t: Testimonial; delay: number; tilt: number }) {
  const look = lookFor(t.id)
  return (
    <figure
      className={`tm-card shrink-0 rounded-3xl border p-4 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.6)] ${widthFor(t.message)} ${look.card}`}
      style={{ '--d': `${delay}ms`, '--tilt': `${tilt}deg` } as React.CSSProperties}
    >
      <blockquote className="text-[0.875rem] leading-relaxed">
        <span aria-hidden="true" className={`mr-1 font-serif text-2xl leading-none ${look.quote}`}>
          &ldquo;
        </span>
        {t.message}
      </blockquote>
      <figcaption className="mt-3 flex items-center gap-3">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-black/15 text-sm font-medium">
          {t.name.trim().charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate font-medium">{t.name}</span>
          {t.label ? <span className={`block font-mono text-[0.6875rem] uppercase ${look.meta}`}>{t.label}</span> : null}
        </span>
      </figcaption>
    </figure>
  )
}

// Tall portrait screens (portrait tablets, rotated monitors) have room for more rows of cards.
const PORTRAIT = '(max-aspect-ratio: 1/1)'
function useRowCount() {
  const three = useMediaQuery(`${PORTRAIT} and (min-height: 1000px)`)
  const four = useMediaQuery(`${PORTRAIT} and (min-height: 1600px)`)
  const five = useMediaQuery(`${PORTRAIT} and (min-height: 2200px)`)
  return five ? 5 : four ? 4 : three ? 3 : 2
}

function Row({ items, row, rows, moving }: { items: Testimonial[]; row: number; rows: number; moving: boolean }) {
  const dir = row % 2 === 0 ? 'left' : 'right'
  // The top row hangs from its bottom edge and the bottom row from its top, so the rows meet flush in the middle
  // and the uneven card heights show on the outside, like a sideways masonry wall. A middle row is centred.
  const align = row === 0 ? 'items-end' : row === rows - 1 ? 'items-start' : 'items-center'
  const cards = (copy: number) =>
    items.map((t, i) => <Card key={`${copy}-${t.id}`} t={t} delay={copy ? 0 : row * 140 + Math.min(i, 7) * 80} tilt={i % 2 ? 3 : -3} />)
  return (
    <div data-dir={dir} className="tm-row overflow-hidden">
      {moving ? (
        <div className={`tm-track flex w-max ${align}`} style={{ animationDuration: `${items.length * SECONDS_PER_CARD}s` }}>
          <div className={`flex gap-4 pr-4 ${align}`}>{cards(0)}</div>
          {/* Second copy only closes the loop; it is hidden from assistive tech and keyboard. */}
          <div aria-hidden="true" inert className={`flex gap-4 pr-4 ${align}`}>
            {cards(1)}
          </div>
        </div>
      ) : (
        <div className={`flex gap-4 overflow-x-auto px-4 pb-2 ${align}`}>{cards(0)}</div>
      )}
    </div>
  )
}

function Wall({ items, paused }: { items: Testimonial[]; paused: boolean }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const rowCount = Math.min(useRowCount(), items.length)
  const rows = Array.from({ length: rowCount }, (_, r) => items.filter((_, i) => i % rowCount === r))
  const moving = !reduced

  return (
    <div>
      <div data-paused={paused} className="tm-wall flex flex-col gap-4">
        {rows.map((r, i) => (
          <Row key={i} items={r} row={i} rows={rows.length} moving={moving} />
        ))}
      </div>
    </div>
  )
}

function Skeleton() {
  const rowCount = useRowCount()
  return (
    <div className="flex flex-col gap-4 overflow-hidden px-4">
      <p role="status" className="sr-only">
        Memuat testimoni
      </p>
      {Array.from({ length: rowCount }, (_, r) => r).map((r) => (
        <div key={r} className={`flex gap-4 ${r % 2 ? 'pl-16' : ''}`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 w-72 shrink-0 animate-pulse rounded-3xl border border-line bg-surface-2" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function Testimonials() {
  const { state, data, reload } = useRemote(getTestimonials, { isEmpty: (d) => d.length === 0 })
  const ref = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)
  const [paused, setPaused] = useState(false)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')

  // Cards play their entrance once, the first time the section comes into view.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  let body: React.ReactNode
  if (state === 'success' && data) {
    body = <Wall items={data} paused={paused} />
  } else if (state === 'empty') {
    body = (
      <div className="mx-auto max-w-xl px-4">
        <p className="rounded-3xl border border-line bg-surface-2 p-6 text-center text-lg">{FEEDBACK_TEXT}</p>
      </div>
    )
  } else if (state === 'error') {
    body = (
      <div className="mx-auto max-w-xl px-4">
        <SectionState state="error" errorText="Testimoni belum bisa dimuat." onRetry={reload} />
      </div>
    )
  } else {
    body = <Skeleton />
  }

  return (
    <section
      ref={ref}
      id="testimoni"
      aria-labelledby="testimoni-title"
      data-inview={inView}
      className="tm-section relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden py-10"
    >
      <div className="tm-head mx-auto mb-8 max-w-2xl px-4 text-center">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.06em] text-green-text">Testimoni</p>
        <h2 id="testimoni-title" className="text-4xl font-medium tracking-tight sm:text-5xl">
          Apa kata mereka
        </h2>
        <p className="mt-3 text-muted">Pesan dari .feedback pengguna SuikaBot yang sudah ditinjau admin.</p>
      </div>
      {body}
      <div className="tm-head mt-8 flex flex-wrap items-center justify-center gap-3 px-4">
        <OpenChatButton text=".feedback " label="Kirim feedback" location="testimonials" />
        {state === 'success' && !reduced ? (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium hover:bg-surface-2"
          >
            {paused ? 'Putar testimoni' : 'Jeda testimoni'}
          </button>
        ) : null}
      </div>
    </section>
  )
}
