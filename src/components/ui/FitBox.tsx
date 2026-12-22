'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'

const MIN_SCALE = 0.45

// Matches the `wide` CSS variant in globals.css: landscape-shaped screens that get side-by-side layouts.
export const WIDE_QUERY = '(min-width: 1024px) and (min-aspect-ratio: 1/1), (min-width: 700px) and (min-aspect-ratio: 3/2)'
// Single-column layouts on screens at least this wide (portrait tablets, rotated monitors) let fitted content grow.
export const GROW_QUERY = '(min-width: 768px)'
export const GROW_MAX_SCALE = 1.35
// Large screens, landscape 1080p and up or tall portrait monitors: whole sections scale up to fill the screen.
// Keep in sync with the `big` CSS variant.
export const BIG_QUERY = '(min-width: 1600px) and (min-height: 860px) and (min-aspect-ratio: 1/1), (min-width: 1000px) and (min-height: 1500px) and (max-aspect-ratio: 1/1)'
export const BIG_MAX_SCALE = 1.6

/**
 * Shows its child whole in the height a flex column leaves for it: scaled down instead of cut off when space is short,
 * and, with maxScale above 1, scaled up (and centred) when there is room to spare, as on tall tablets.
 * Give it a shrinkable basis (flex-[0_1_auto] min-h-0). When it may grow, it asks the column for up to maxScale times
 * its natural height, so the column's other items stay grouped around it instead of being pushed apart.
 */
export function FitBox({
  children,
  className = '',
  maxScale = 1,
  fill = false,
  capWidth = false,
  animate = false,
}: {
  children: React.ReactNode
  className?: string
  maxScale?: number
  // The box already has a set height (h-full in a sized parent), so it must not ask for a flex basis.
  fill?: boolean
  // Also keep the scaled child within the box's width (the child must be narrower than the box to grow).
  capWidth?: boolean
  // Ease between sizes when the content changes (callers only pass this where motion is allowed).
  animate?: boolean
}) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState({ scale: 1, offset: 0, need: 0 })

  useLayoutEffect(() => {
    const o = outer.current
    const i = inner.current
    if (!o || !i || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      // offsetHeight ignores the transform, so this is always the child's natural height.
      const need = i.offsetHeight
      if (need <= 0) return
      const avail = o.clientHeight
      const child = i.firstElementChild as HTMLElement | null
      const widthCap = capWidth && child && child.offsetWidth > 0 ? o.clientWidth / child.offsetWidth : Infinity
      const scale = Math.max(MIN_SCALE, Math.min(maxScale, avail / need, widthCap))
      const offset = Math.max(0, (avail - need * scale) / 2)
      setFit((f) =>
        Math.abs(f.scale - scale) < 0.005 && Math.abs(f.offset - offset) < 1 && f.need === need ? f : { scale, offset, need },
      )
    }
    const ro = new ResizeObserver(measure)
    ro.observe(o)
    ro.observe(i)
    return () => ro.disconnect()
  }, [maxScale, capWidth])

  const moved = fit.scale !== 1 || fit.offset > 0
  return (
    <div
      ref={outer}
      className={`min-h-0 ${className}`}
      style={!fill && maxScale > 1 && fit.need > 0 ? { flexBasis: fit.need * maxScale } : undefined}
    >
      <div
        ref={inner}
        style={{
          ...(moved ? { transform: `translateY(${fit.offset}px) scale(${fit.scale})`, transformOrigin: 'top center' } : null),
          ...(animate ? { transition: 'transform 0.45s ease-out' } : null),
        }}
      >
        {children}
      </div>
    </div>
  )
}

/** On large desktops, scales a whole section's content up to fill the height it is given; elsewhere renders it as is. */
export function BigFit({ children }: { children: React.ReactNode }) {
  const big = useMediaQuery(BIG_QUERY)
  if (!big) return <>{children}</>
  return (
    <FitBox fill capWidth maxScale={BIG_MAX_SCALE} className="h-full w-full">
      {children}
    </FitBox>
  )
}
