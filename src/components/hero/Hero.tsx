'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ChatCta } from '@/components/cta/ChatCta'
import { BigFit } from '@/components/ui/FitBox'
import { AnimatedBackground } from './AnimatedBackground'
import { ChatSimulation } from './ChatSimulation'
import { chatScript } from './chatScript'
import { PauseButton } from '@/components/ui/PauseButton'

// How long after the page has loaded the decorative layers appear.
const DECOR_DELAY_MS = 600

/**
 * The aura and the phone are the most expensive things to draw: on a cold GPU cache the first frame that holds them
 * blocks the page for seconds (measured with Lighthouse). So the first frame shows only the copy and the buttons,
 * and the decoration fades in once the page has loaded. Its space is kept from the start, so nothing shifts.
 */
function useDecorReady() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const show = () => {
      timer = setTimeout(() => setReady(true), DECOR_DELAY_MS)
    }
    if (document.readyState === 'complete') show()
    else window.addEventListener('load', show, { once: true })
    return () => {
      window.removeEventListener('load', show)
      clearTimeout(timer)
    }
  }, [])
  return ready
}

/**
 * Whether the hero is on screen. While any animation runs, phones redo style and paint work on every frame, so the
 * hero's motion stops once it is scrolled away and picks up again when it comes back.
 */
function useOnScreen(ref: React.RefObject<HTMLElement | null>) {
  const [onScreen, setOnScreen] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((entries) => setOnScreen(entries.some((e) => e.isIntersecting)))
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return onScreen
}

export function Hero() {
  const [paused, setPaused] = useState(false)
  const decor = useDecorReady()
  const ref = useRef<HTMLElement>(null)
  const onScreen = useOnScreen(ref)
  // The visitor's pause, plus the moments when nobody can see the motion anyway.
  const still = paused || !decor || !onScreen

  return (
    // Large desktops: the hero takes the first screen and its content scales up to fill it.
    <section ref={ref} className="relative isolate overflow-hidden big:h-[calc(100svh-4rem)]">
      <div className="hero-decor" data-on={decor}>
        <AnimatedBackground paused={paused || !onScreen} />
      </div>
      <BigFit>
      <div className="hero-grid mx-auto grid max-w-6xl items-center md:max-w-2xl wide:max-w-6xl gap-6 px-4 pb-14 pt-6 sm:gap-10 sm:px-6 sm:pt-10 md:gap-12 md:pb-20 md:pt-16 wide:grid-cols-[1.1fr_1fr] wide:gap-9">
        <div>
          <h1 className="mb-3 text-[clamp(1.5rem,9vw,2.25rem)] font-medium leading-[1.06] tracking-tight sm:mb-3.5 sm:text-5xl">
            Teman baru di WhatsApp, <span className="hero-mark">biar harimu lebih seru.</span>
          </h1>
          <p className="mb-5 max-w-[34ch] text-[15px] leading-relaxed text-text sm:mb-6 sm:text-[17px]">
            Chat SuikaBot kapan saja, sendirian atau ajak bareng di grup. Kirim .menu untuk mulai.
          </p>
          {/* On narrow phones the buttons shrink a little so the phone mockup still peeks above the fold. */}
          <div className="hero-ctas flex flex-wrap items-center gap-2.5">
            <ChatCta location="hero" variant="primary" />
            <Link
              href="/commands"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-surface/80 px-6 text-base font-medium hover:bg-surface-2"
            >
              Lihat commands
            </Link>
          </div>
        </div>
        <div className="hero-decor" data-on={decor}>
          <div data-testid="chat-simulation" data-paused={paused}>
            {/* The conversation starts once the phone is visible, so nobody misses its first messages. */}
            <ChatSimulation script={chatScript} paused={still} />
          </div>
          <div className="mx-auto mt-1 flex max-w-[300px] justify-end md:max-w-[340px] wide:mr-0 wide:max-w-[300px]">
            <PauseButton
              paused={paused}
              onToggle={() => setPaused((p) => !p)}
              pauseLabel="Jeda animasi"
              playLabel="Lanjutkan animasi"
              size="compact"
            />
          </div>
        </div>
      </div>
      </BigFit>
    </section>
  )
}
