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

beforeEach(() => {
  vi.useFakeTimers()
  stubReducedMotion(false)
})
afterEach(() => {
  vi.useRealTimers()
  window.matchMedia = original
})

describe('chatScript', () => {
  it('has the six real steps and no em dash', () => {
    expect(chatScript).toHaveLength(6)
    expect(chatScript.map((s) => s.from)).toEqual(['user', 'bot', 'user', 'bot', 'user', 'bot'])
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

  it('plays through, waits 4 seconds, then restarts', () => {
    render(<ChatSimulation script={chatScript} paused={false} />)
    advance(5600)
    expect(messages()).toHaveLength(6)
    expect(screen.queryByTestId('typing-indicator')).toBeNull()
    advance(3950)
    expect(messages()).toHaveLength(6)
    advance(50)
    expect(messages()).toHaveLength(1)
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
    expect(messages()).toHaveLength(6)
    expect(screen.queryByTestId('typing-indicator')).toBeNull()
    advance(20000)
    expect(messages()).toHaveLength(6)
  })

  it('renders media placeholders as labelled boxes', () => {
    stubReducedMotion(true)
    render(<ChatSimulation script={chatScript} paused={false} />)
    expect(screen.getByText('[gambar dari pemilik]')).toBeInTheDocument()
    expect(screen.getByText('[stiker dari pemilik]')).toBeInTheDocument()
  })

  it('hides the animation from assistive tech and offers a text summary', () => {
    render(<ChatSimulation script={chatScript} paused={false} />)
    expect(screen.getByTestId('chat-animation')).toHaveAttribute('aria-hidden', 'true')
    expect(
      screen.getByText('Contoh percakapan: kirim p atau .menu ke SuikaBot untuk melihat daftar perintah.'),
    ).toBeInTheDocument()
  })
})
