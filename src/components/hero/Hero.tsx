'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ChatCta } from '@/components/cta/ChatCta'
import { getBots, getIdentities } from '@/lib/api/client'
import { botState } from '@/lib/bots'
import { formatNumber } from '@/lib/format'
import { useRemote } from '@/lib/hooks/useRemote'
import { AnimatedBackground } from './AnimatedBackground'
import { ChatSimulation } from './ChatSimulation'
import { chatScript } from './chatScript'

function HeroInfo() {
  const bots = useRemote(getBots)
  const ids = useRemote(getIdentities)
  if (bots.state !== 'success' || ids.state !== 'success' || !bots.data || !ids.data) return null

  const online = bots.data.list.filter((b) => botState(b) === 'online').length
  const parts = [
    `${formatNumber(ids.data.total)} pengguna`,
    bots.data.version ? `versi ${bots.data.version}` : null,
    online > 0 ? `${online} nomor online` : null,
  ].filter((p): p is string => p !== null)

  return (
    <p data-testid="hero-info" className="mt-5 font-mono text-xs text-text">
      {parts.join(' · ')}
    </p>
  )
}

export function Hero() {
  const [paused, setPaused] = useState(false)

  return (
    <section className="relative isolate overflow-hidden">
      <AnimatedBackground paused={paused} />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-10 sm:px-6 md:grid-cols-[1.1fr_1fr] md:gap-9 md:pb-20 md:pt-16">
        <div>
          <p className="mb-3.5 font-mono text-xs uppercase tracking-[0.06em] text-green-text">
            Bot WhatsApp · by Suika Studio
          </p>
          <h1 className="mb-3.5 text-4xl font-medium leading-[1.06] tracking-tight sm:text-5xl">
            Ketik perintah, <span className="hero-mark">SuikaBot langsung membalas.</span>
          </h1>
          <p className="mb-6 max-w-[34ch] text-[17px] leading-relaxed text-text">
            Simpan nomornya, ketik perintah, bot langsung membalas. Bisa di chat pribadi maupun grup.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <ChatCta location="hero" variant="primary" />
            <Link
              href="/commands"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-surface/80 px-6 text-base font-medium hover:bg-surface-2"
            >
              Lihat commands
            </Link>
          </div>
          <HeroInfo />
        </div>
        <div>
          <div data-testid="chat-simulation" data-paused={paused}>
            <ChatSimulation script={chatScript} paused={paused} />
          </div>
          <div className="mx-auto mt-2 flex max-w-[330px] justify-end md:mr-0">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface/80 px-4 text-xs hover:bg-surface-2"
            >
              {paused ? 'Lanjutkan animasi' : 'Jeda animasi'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
