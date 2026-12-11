'use client'

import { useEffect, useRef, useState } from 'react'

// Set once the first page load has hydrated. Later client-side navigations have no server HTML to keep,
// so they render their sections straight away.
let appHydrated = false

type Mode = 'server' | 'waiting' | 'live'

/**
 * Keeps a below-the-fold section's server HTML on screen but holds off hydrating it (running its components,
 * effects and data requests) until it comes within a screen of the viewport, or the visitor tabs or taps into it.
 * That keeps the first load's main thread free for the hero. The HTML is complete from the start, so search engines
 * and visitors see the same content, and nothing moves when the section comes alive.
 */
export function Deferred({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<Mode>(() => (typeof window === 'undefined' ? 'server' : appHydrated ? 'live' : 'waiting'))

  useEffect(() => {
    appHydrated = true
    if (mode !== 'waiting') return
    const box = ref.current
    if (!box) return
    const wake = () => setMode('live')
    // display: contents has no box of its own, so watch the section inside it.
    const target = box.firstElementChild ?? box
    let io: IntersectionObserver | undefined
    if (typeof IntersectionObserver === 'undefined') wake()
    else {
      io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && wake(), { rootMargin: '100% 0px' })
      io.observe(target)
    }
    box.addEventListener('focusin', wake)
    box.addEventListener('pointerdown', wake)
    return () => {
      io?.disconnect()
      box.removeEventListener('focusin', wake)
      box.removeEventListener('pointerdown', wake)
    }
  }, [mode])

  if (mode === 'waiting') {
    // While hydrating, an element with dangerouslySetInnerHTML keeps the DOM the server sent untouched.
    return <div ref={ref} className="contents" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
  }
  return (
    <div ref={ref} className="contents">
      {children}
    </div>
  )
}
