import { afterEach, describe, expect, it, vi } from 'vitest'
import { track } from '@/lib/track'

afterEach(() => {
  delete (window as unknown as { clarity?: unknown }).clarity
})

describe('track', () => {
  it('does not throw without window.clarity', () => {
    expect(() => track('chat_cta_click', { location: 'hero' })).not.toThrow()
  })
  it('calls event and set per attribute', () => {
    const clarity = vi.fn()
    ;(window as unknown as { clarity: typeof clarity }).clarity = clarity
    track('chat_cta_click', { location: 'hero', result: 'opened' })
    expect(clarity).toHaveBeenCalledWith('event', 'chat_cta_click')
    expect(clarity).toHaveBeenCalledWith('set', 'location', 'hero')
    expect(clarity).toHaveBeenCalledWith('set', 'result', 'opened')
    expect(clarity).toHaveBeenCalledTimes(3)
  })
  it('swallows errors thrown by clarity', () => {
    ;(window as unknown as { clarity: () => void }).clarity = () => {
      throw new Error('boom')
    }
    expect(() => track('status_chat_click', {})).not.toThrow()
  })
})
