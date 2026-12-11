import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ChatSimulation } from '@/components/hero/ChatSimulation'
import { chatScript } from '@/components/hero/chatScript'

const original = window.matchMedia

function stubReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

// Step in small chunks so effects re-run (and re-schedule) between timers, as in a browser.
const advance = (ms: number) => {
  for (let t = 0; t < ms; t += 50) act(() => void vi.advanceTimersByTime(Math.min(50, ms - t)))
}
const messages = () => screen.queryAllByTestId('chat-message')
const mediaSrc = (kind: string) => document.querySelector(`[data-media="${kind}"] img`)?.getAttribute('src')

beforeEach(() => {
  vi.useFakeTimers()
  stubReducedMotion(false)
})
afterEach(() => {
  vi.useRealTimers()
  window.matchMedia = original
})

describe('chatScript', () => {
  it('runs p, .menu, sticker, .dl, then sticker to GIF, and has no em dash', () => {
    expect(chatScript).toHaveLength(11)
    expect(chatScript.map((s) => s.from)).toEqual(['user', 'bot', 'user', 'bot', 'user', 'bot', 'user', 'bot', 'user', 'user', 'bot'])
    expect(chatScript[6].content.startsWith('.dl ')).toBe(true)
    expect(chatScript.map((s) => s.media).filter(Boolean)).toEqual(['image', 'sticker', 'video', 'user-sticker', 'gif'])
    expect(chatScript[0].content).toBe('p')
    expect(JSON.stringify(chatScript)).not.toContain('\u2014')
  })
})

describe('ChatSimulation', () => {
  it('starts with the first message and a typing indicator before the bot reply', () => {
    render(<ChatSimulation script={chatScript} paused={false} />)
    expect(messages()).toHaveLength(1)
    expect(screen.getByTestId('typing-indicator')).toBeInTheDocument()
  })

  it('shows the bot reply after the typing delay (1000 to 1500 ms)', () => {
    render(<ChatSimulation script={chatScript} paused={false} />)
    advance(999)
    expect(messages()).toHaveLength(1)
    advance(501)
    expect(messages()).toHaveLength(2)
    expect(screen.queryByTestId('typing-indicator')).toBeNull()
  })

  // Five bot replies (1200 ms each) and five user messages (1000 ms each) after the first one.
  const ROUND_MS = 5 * 1200 + 5 * 1000

  it('plays the whole round, then continues with p in the same chat instead of clearing it', () => {
    render(<ChatSimulation script={chatScript} paused={false} />)
    advance(ROUND_MS)
    expect(messages()).toHaveLength(11)
    expect(screen.queryByTestId('typing-indicator')).toBeNull()
    advance(3150)
    expect(messages()).toHaveLength(11)
    advance(50)
    const all = messages()
    expect(all).toHaveLength(12)
    expect(all[11]).toHaveTextContent(/^p/)
    // The clock moves on for the new round.
    expect(all[11]).toHaveTextContent('20.19')
  })

  it('keeps only the latest messages in the DOM as rounds go on', () => {
    render(<ChatSimulation script={chatScript} paused={false} />)
    advance(ROUND_MS * 3)
    expect(messages().length).toBeLessThanOrEqual(12)
  })

  it('shows the converted GIF as a cover first, then plays it', () => {
    render(<ChatSimulation script={chatScript} paused={false} />)
    advance(ROUND_MS)
    expect(mediaSrc('gif')).toBe('/chat/convert-sticker-still.webp')
    advance(1300)
    expect(mediaSrc('gif')).toBe('/chat/convert-sticker.webp')
  })

  it('does not advance while paused', () => {
    render(<ChatSimulation script={chatScript} paused />)
    advance(20000)
    expect(messages()).toHaveLength(1)
  })

  it('stops mid-way when paused and resumes after', () => {
    const { rerender } = render(<ChatSimulation script={chatScript} paused={false} />)
    advance(1500)
    expect(messages()).toHaveLength(2)
    rerender(<ChatSimulation script={chatScript} paused />)
    advance(20000)
    expect(messages()).toHaveLength(2)
    rerender(<ChatSimulation script={chatScript} paused={false} />)
    advance(1500)
    expect(messages()).toHaveLength(3)
  })

  it('clears timers on unmount', () => {
    const { unmount } = render(<ChatSimulation script={chatScript} paused={false} />)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('shows every message at once without typing under reduced motion', () => {
    stubReducedMotion(true)
    render(<ChatSimulation script={chatScript} paused={false} />)
    expect(messages()).toHaveLength(11)
    expect(screen.queryByTestId('typing-indicator')).toBeNull()
    advance(20000)
    expect(messages()).toHaveLength(11)
  })

  it('shows the still frame for image and sticker under reduced motion', () => {
    stubReducedMotion(true)
    render(<ChatSimulation script={chatScript} paused={false} />)
    expect(mediaSrc('image')).toBe('/chat/sticker-demo-still.webp')
    expect(mediaSrc('sticker')).toBe('/chat/sticker-demo-still.webp')
    expect(mediaSrc('user-sticker')).toBe('/chat/convert-sticker-still.webp')
    expect(mediaSrc('gif')).toBe('/chat/convert-sticker-still.webp')
  })

  it('plays the animated sticker while running and swaps to the still frame when paused', () => {
    const { rerender } = render(<ChatSimulation script={chatScript} paused={false} />)
    advance(6000)
    expect(mediaSrc('image')).toBe('/chat/sticker-demo.webp')
    expect(mediaSrc('sticker')).toBe('/chat/sticker-demo.webp')
    rerender(<ChatSimulation script={chatScript} paused />)
    expect(mediaSrc('sticker')).toBe('/chat/sticker-demo-still.webp')
  })

  it('hides the animation from assistive tech and offers a text summary', () => {
    render(<ChatSimulation script={chatScript} paused={false} />)
    expect(screen.getByTestId('chat-animation')).toHaveAttribute('aria-hidden', 'true')
    expect(
      screen.getByText('Contoh percakapan: kirim p atau .menu ke SuikaBot untuk melihat daftar perintah.'),
    ).toBeInTheDocument()
  })
})
