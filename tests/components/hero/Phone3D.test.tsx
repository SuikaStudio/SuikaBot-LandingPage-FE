import { fireEvent, render, screen } from '@testing-library/react'
import { act } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Phone3D } from '@/components/hero/Phone3D'

function drag(dx: number, dy: number) {
  const stage = screen.getByTestId('phone-3d')
  fireEvent.pointerDown(stage, { clientX: 100, clientY: 100, button: 0, pointerType: 'mouse', pointerId: 1 })
  fireEvent.pointerMove(stage, { clientX: 100 + dx, clientY: 100 + dy, pointerType: 'mouse', pointerId: 1 })
  return stage
}

describe('Phone3D', () => {
  it('turns while dragged, within its limit, and faces front again when let go', () => {
    render(<Phone3D paused={false} reduced={false}>phone</Phone3D>)
    const tilt = screen.getByTestId('phone-tilt')
    const stage = drag(1000, 0)
    expect(tilt.style.transform).toBe('rotateX(0deg) rotateY(35deg)')
    fireEvent.pointerUp(stage, { pointerId: 1 })
    expect(tilt.style.transform).toBe('rotateX(0deg) rotateY(0deg)')
  })
  it('only turns sideways on touch, leaving vertical swipes to the page', () => {
    render(<Phone3D paused={false} reduced={false}>phone</Phone3D>)
    const stage = screen.getByTestId('phone-3d')
    fireEvent.pointerDown(stage, { clientX: 100, clientY: 100, pointerType: 'touch', pointerId: 2 })
    fireEvent.pointerMove(stage, { clientX: 120, clientY: 300, pointerType: 'touch', pointerId: 2 })
    expect(screen.getByTestId('phone-tilt').style.transform).toBe('rotateX(0deg) rotateY(7deg)')
  })
  it('draws the depth layers on a touch screen only from a drag until the phone has settled', () => {
    vi.useFakeTimers()
    const touch = vi.spyOn(window, 'matchMedia').mockImplementation(
      (query) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
    )
    try {
      const { container } = render(<Phone3D paused={false} reduced={false}>phone</Phone3D>)
      const layers = () => container.querySelectorAll('[style*="translateZ(-"]').length
      expect(layers()).toBe(0)
      const stage = drag(100, 0)
      expect(layers()).toBe(8)
      fireEvent.pointerUp(stage, { pointerId: 1 })
      expect(layers()).toBe(8)
      act(() => vi.advanceTimersByTime(900))
      expect(layers()).toBe(0)
    } finally {
      touch.mockRestore()
      vi.useRealTimers()
    }
  })
  it('stays still under reduced motion', () => {
    render(<Phone3D paused={false} reduced>phone</Phone3D>)
    drag(200, 0)
    expect(screen.getByTestId('phone-tilt').style.transform).toBe('rotateX(0deg) rotateY(0deg)')
  })
})
