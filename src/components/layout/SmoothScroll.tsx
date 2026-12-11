'use client'

import Lenis from 'lenis'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

let active: Lenis | null = null

/** Glides back to the top of the page; jumps there instead when reduced motion is on. */
export function scrollToTop() {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, 0)
    return
  }
  // Longer trips take a little longer, so a long page does not whip past.
  const duration = Math.min(2, 0.8 + window.scrollY / 6000)
  if (active) active.scrollTo(0, { duration, easing: easeInOutCubic, force: true })
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}

/**
 * Eased mouse-wheel scrolling (Lenis), tuned like antislop.ai.id. Touch keeps the phone's native scrolling, and
 * nothing is smoothed for visitors who ask for reduced motion. The page still scrolls the window itself, so sticky
 * sections, IntersectionObservers and anchors keep working.
 */
export function SmoothScroll() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const lenis = useRef<Lenis | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    if (reduced) return
    const l = new Lenis({
      autoRaf: true,
      duration: 0.9,
      easing: easeOutCubic,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1,
      anchors: true,
    })
    lenis.current = l
    active = l
    return () => {
      l.destroy()
      lenis.current = null
      active = null
    }
  }, [reduced])

  // A new page starts at the top; drop any glide still running from the previous page.
  useEffect(() => {
    lenis.current?.scrollTo(0, { immediate: true, force: true })
  }, [pathname])

  return null
}
