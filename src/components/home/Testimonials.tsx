'use client'

import { useEffect, useState } from 'react'
import { OpenChatButton } from '@/components/cta/OpenChatButton'
import { SectionState } from '@/components/ui/SectionState'
import { getTestimonials } from '@/lib/api/client'
import type { Testimonial } from '@/lib/api/types'
import { useRemote } from '@/lib/hooks/useRemote'
import { SectionShell } from './SectionShell'

const ADVANCE_MS = 7000
const btn =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-medium hover:bg-surface-2'

function Carousel({ items }: { items: Testimonial[] }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const many = items.length > 1
  const playing = many && !paused && !reduced

  useEffect(() => {
    // Read once on mount: matchMedia only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setIndex((i) => (i + 1) % items.length), ADVANCE_MS)
    return () => clearInterval(id)
  }, [playing, items.length])

  const current = items[index % items.length]

  return (
    <div>
      <figure aria-live={playing ? 'off' : 'polite'} className="rounded-2xl border border-line bg-surface-2 p-6 md:p-8">
        <blockquote className="text-lg leading-relaxed md:text-xl">{current.message}</blockquote>
        <figcaption className="mt-4">
          <span className="font-medium">{current.name}</span>
          {current.label ? <span className="ml-2 font-mono text-xs uppercase text-muted">{current.label}</span> : null}
        </figcaption>
      </figure>
      {many ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" className={btn} onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)}>
            Sebelumnya
          </button>
          <button type="button" className={btn} onClick={() => setIndex((i) => (i + 1) % items.length)}>
            Berikutnya
          </button>
          {reduced ? null : (
            <button type="button" className={btn} onClick={() => setPaused((p) => !p)}>
              {paused ? 'Putar carousel' : 'Jeda carousel'}
            </button>
          )}
          <span className="font-mono text-xs text-muted">
            {(index % items.length) + 1} / {items.length}
          </span>
        </div>
      ) : null}
    </div>
  )
}

export function Testimonials() {
  const { state, data, reload } = useRemote(getTestimonials, { isEmpty: (d) => d.length === 0 })

  let body: React.ReactNode
  if (state === 'success' && data) {
    body = <Carousel items={data} />
  } else if (state === 'empty') {
    body = (
      <div className="rounded-2xl border border-line bg-surface-2 p-6">
        <p className="mb-4 max-w-prose text-lg">Kirim .feedback di SuikaBot, pesan terpilih bisa tampil di sini.</p>
        <OpenChatButton text=".feedback " label="Kirim feedback" location="testimonials" />
      </div>
    )
  } else if (state === 'error') {
    body = <SectionState state="error" errorText="Testimoni belum bisa dimuat." onRetry={reload} />
  } else {
    body = <SectionState state="loading" />
  }

  return (
    <SectionShell id="testimoni" label="Testimoni" title="Apa kata mereka" className="py-14 md:py-20">
      {body}
    </SectionShell>
  )
}
