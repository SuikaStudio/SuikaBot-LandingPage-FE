'use client'

import { useRef, useState } from 'react'

// How far the phone may be turned by dragging, in degrees. Narrow screens get a gentler range so the turned phone
// stays inside the hero.
const MAX_Y = 35
const MAX_Y_NARROW = 26
const MAX_X = 14
// Layers behind the face give the body its thickness when it turns.
const DEPTH_LAYERS = 8
const LAYER_GAP = 1.5

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/**
 * Puts the hero phone in 3D with CSS only: it floats gently, can be turned within a small range by dragging (mouse or
 * a sideways swipe; vertical swipes still scroll the page) and springs back to face front when let go.
 * Reduced motion: no float, no turning. The pause button stops the float as it stops the chat.
 */
export function Phone3D({ children, paused, reduced }: { children: React.ReactNode; paused: boolean; reduced: boolean }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; y: number; rx: number; ry: number; maxY: number } | null>(null)

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || (e.pointerType === 'mouse' && e.button !== 0)) return
    drag.current = { x: e.clientX, y: e.clientY, rx: tilt.x, ry: tilt.y, maxY: window.innerWidth < 480 ? MAX_Y_NARROW : MAX_Y }
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId)
    } catch {
      // The pointer can already be gone (a very quick tap); the drag still works while it stays over the phone.
    }
    setDragging(true)
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const y = clamp(d.ry + (e.clientX - d.x) * 0.35, -d.maxY, d.maxY)
    // Touch only turns sideways: an up or down swipe belongs to the page scroll.
    const x = e.pointerType === 'touch' ? d.rx : clamp(d.rx - (e.clientY - d.y) * 0.25, -MAX_X, MAX_X)
    setTilt({ x, y })
  }
  const release = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(false)
    setTilt({ x: 0, y: 0 })
  }

  return (
    <div
      data-testid="phone-3d"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      className={`phone-stage relative ${reduced ? '' : dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
    >
      <div className="phone-float" data-paused={paused}>
        <div
          data-testid="phone-tilt"
          className="phone-tilt relative"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: dragging ? 'none' : 'transform 0.9s cubic-bezier(0.2, 1.5, 0.4, 1)',
          }}
        >
          {Array.from({ length: DEPTH_LAYERS }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="absolute inset-0 rounded-[46px] bg-[#141b0e]"
              style={{ transform: `translateZ(${-(i + 1) * LAYER_GAP}px)`, filter: `brightness(${1 - i * 0.06})` }}
            />
          ))}
          {children}
          {/* A soft glare across the glass that slides as the phone turns. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[9px] rounded-[37px]"
            style={{
              transform: 'translateZ(1px)',
              backgroundImage: 'linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.09) 50%, transparent 62%)',
              backgroundSize: '260% 100%',
              backgroundPosition: `${50 - tilt.y * 1.6}% 0`,
              transition: dragging ? 'none' : 'background-position 0.9s cubic-bezier(0.2, 1.5, 0.4, 1)',
            }}
          />
        </div>
      </div>
      <span aria-hidden="true" className="phone-shadow" data-paused={paused} />
    </div>
  )
}
