'use client'

import { useEffect, useRef, useState } from 'react'
import { logo } from '@/lib/brand'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'

const BASELINE = 160
const FONT_SIZE = 205
const O_INDEX = 6 // "SuikaBot": the o the mascot hides behind
const MAX_BLINKS = 4

// Eye whites in the calm logogram (256x284), measured from the image: centre and radii.
const IMG = { w: logo.logogramCalm.width, h: logo.logogramCalm.height }
const EYES = [
  { cx: 60, cy: 186.5, rx: 22, ry: 30.5 },
  { cx: 189, cy: 187.5, rx: 23, ry: 30.5 },
]
const PUPIL_R = 9.5
const BODY = '#b3c854'

type Spot = { x: number; top: number; width: number; clipY: number }

/**
 * Oversized "SuikaBot" with the mascot peeking over the o. It rises when the footer comes into view, its eyes follow
 * the pointer (or the last tap), it blinks a few times and then stays still, and a click makes it duck and pop back up.
 */
export function FooterWordmark() {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const svgRef = useRef<SVGSVGElement>(null)
  const textRef = useRef<SVGTextElement>(null)
  const mascotRef = useRef<SVGGElement>(null)
  const [spot, setSpot] = useState<Spot | null>(null)
  const [inView, setInView] = useState(false)
  const [ducking, setDucking] = useState(false)
  const [blink, setBlink] = useState(0)
  const [look, setLook] = useState({ x: 0, y: 0 })

  // Place the mascot from the o's real ink box once the font is in.
  useEffect(() => {
    let alive = true
    const place = () => {
      const t = textRef.current
      if (!alive || !t || typeof t.getExtentOfChar !== 'function') return
      const ctx = document.createElement('canvas').getContext('2d')
      if (!ctx) return
      ctx.font = `700 ${FONT_SIZE}px ${getComputedStyle(t).fontFamily}`
      const m = ctx.measureText('o')
      const cell = t.getExtentOfChar(O_INDEX)
      const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
      const centre = cell.x + m.width / 2
      const top = BASELINE - m.actualBoundingBoxAscent
      const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
      const width = inkW * 1.02
      setSpot({ x: centre - width / 2, top, width, clipY: top + height * 0.5 })
    }
    if (document.fonts?.ready) document.fonts.ready.then(place)
    else place()
    return () => {
      alive = false
    }
  }, [])

  // Peek while the wordmark is on screen; hide again when it leaves so the next visit gets the entrance too.
  useEffect(() => {
    const el = svgRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.5 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // A few blinks after each entrance, then it holds still (no endless motion).
  useEffect(() => {
    if (!inView || reduced) return
    let count = 0
    let timer: ReturnType<typeof setTimeout>
    const next = () => {
      timer = setTimeout(() => {
        setBlink((b) => b + 1)
        count += 1
        if (count < MAX_BLINKS) next()
      }, 1800 + Math.random() * 2600)
    }
    next()
    return () => clearTimeout(timer)
  }, [inView, reduced])

  // Eyes follow the pointer, or the last tap on touch screens.
  useEffect(() => {
    if (reduced || !spot) return
    let frame = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const g = mascotRef.current
        if (!g) return
        const r = g.getBoundingClientRect()
        if (r.width === 0) return
        const dx = e.clientX - (r.left + r.width / 2)
        const dy = e.clientY - (r.top + r.height * 0.66)
        const dist = Math.hypot(dx, dy) || 1
        const reach = Math.min(1, dist / 240)
        setLook({ x: (dx / dist) * reach, y: (dy / dist) * reach })
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
    }
  }, [reduced, spot])

  const duck = () => {
    if (reduced || ducking) return
    setDucking(true)
    setTimeout(() => setDucking(false), 650)
  }

  const s = spot ? spot.width / IMG.w : 0
  const mh = IMG.h * s
  // Peek: the eyes clear the top of the o; hidden: the whole mascot sits below the clip line.
  const peekTop = spot ? spot.top - mh * 0.72 : 0
  const hiddenShift = spot ? spot.clipY - peekTop + 4 : 0
  const shown = reduced || (inView && !ducking)
  const clipId = 'footer-mascot-clip'

  return (
    <svg ref={svgRef} viewBox="0 -70 892 260" className="block w-full overflow-visible fill-current text-text" aria-hidden="true">
      {spot && (
        <>
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="-70" width="892" height={spot.clipY + 70} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <g
              ref={mascotRef}
              onClick={duck}
              className="cursor-pointer"
              style={{
                transform: `translateY(${shown ? 0 : hiddenShift}px)`,
                transition: reduced ? undefined : `transform ${ducking ? '0.22s ease-in' : '0.6s cubic-bezier(0.34, 1.56, 0.64, 1)'}`,
              }}
            >
              <g transform={`translate(${spot.x} ${peekTop}) scale(${s})`}>
                <image href={logo.logogramCalm.src} width={IMG.w} height={IMG.h} />
                {EYES.map((e, i) => {
                  const mx = e.rx - PUPIL_R - 3
                  const my = e.ry - PUPIL_R - 5
                  return (
                    <g key={i}>
                      <circle cx={e.cx + look.x * mx} cy={e.cy + look.y * my} r={PUPIL_R} fill="#1b240f" style={{ transition: 'cx 0.12s, cy 0.12s' }} />
                      <ellipse
                        key={`lid-${blink}`}
                        cx={e.cx}
                        cy={e.cy}
                        rx={e.rx + 1}
                        ry={e.ry + 1}
                        fill={BODY}
                        className={blink > 0 && !reduced ? 'mascot-blink' : 'mascot-lid'}
                      />
                    </g>
                  )
                })}
              </g>
            </g>
          </g>
        </>
      )}
      <text ref={textRef} x="0" y={BASELINE} textLength="890" lengthAdjust="spacing" className="font-sans" style={{ fontSize: FONT_SIZE, fontWeight: 700 }}>
        SuikaBot
      </text>
    </svg>
  )
}
