import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HowTo, steps } from '@/components/home/HowTo'
import { links } from '@/lib/links'

vi.mock('@/lib/api/client', () => ({ getBots: vi.fn(() => new Promise(() => {})) }))

const originalMatch = window.matchMedia
const originalIO = globalThis.IntersectionObserver

function stubPinned(pinned: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    // The pin query needs motion allowed; the reduced-motion query is the opposite.
    matches: query.includes('reduce)') ? false : pinned,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

const watchers: { el: Element; cb: IntersectionObserverCallback }[] = []

beforeEach(() => {
  watchers.length = 0
  globalThis.IntersectionObserver = class {
    cb: IntersectionObserverCallback
    constructor(cb: IntersectionObserverCallback) {
      this.cb = cb
    }
    observe(el: Element) {
      watchers.push({ el, cb: this.cb })
    }
    disconnect() {}
    unobserve() {}
    takeRecords() {
      return []
    }
  } as unknown as typeof IntersectionObserver
  Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => {
  window.matchMedia = originalMatch
  globalThis.IntersectionObserver = originalIO
})

const enter = (i: number) =>
  act(() => {
    const w = watchers.find(({ el }) => (el as HTMLElement).dataset.index === String(i))
    w?.cb([{ isIntersecting: true, target: w.el } as IntersectionObserverEntry], {} as IntersectionObserver)
  })

const activeCard = () => document.querySelector('[data-testid="howto-card"][data-active="true"]')

describe('HowTo', () => {
  it('has the four steps in order without em dash', () => {
    expect(steps.map((s) => s.tab)).toEqual(['Ping', 'Menu', 'Stiker', 'Channel'])
    expect(JSON.stringify(steps.map(({ title, body }) => ({ title, body })))).not.toContain('\u2014')
  })

  describe('pinned scroll stack', () => {
    beforeEach(() => stubPinned(true))

    it('changes the front card and the side copy as the reader scrolls past each marker', () => {
      render(<HowTo />)
      expect(activeCard()).toHaveTextContent('Langkah 1')
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(steps[0].title)
      enter(2)
      expect(activeCard()).toHaveTextContent('Langkah 3')
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(steps[2].title)
      // Moving forward shuffles the old front card to the back.
      expect(document.querySelector('[data-shuffle="out"]')).toHaveTextContent('Langkah 1')
      expect(screen.getByRole('button', { name: 'Langkah 3: Stiker' })).toHaveAttribute('aria-current', 'step')
    })

    it('scrolls to the step when its button or its card is pressed', () => {
      render(<HowTo />)
      fireEvent.click(screen.getByRole('button', { name: 'Langkah 4: Channel' }))
      expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1)
      fireEvent.click(document.querySelectorAll('[data-testid="howto-card"]')[2])
      expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(2)
    })
  })

  describe('tabbed fallback', () => {
    beforeEach(() => stubPinned(false))

    it('shows the first step and keeps the others inert', () => {
      render(<HowTo />)
      const tabs = screen.getAllByRole('tab')
      expect(tabs).toHaveLength(4)
      expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
      expect(screen.getByRole('tabpanel')).toHaveTextContent(steps[0].title)
      // The cards are decorative pictures of each step, hidden from assistive tech.
      document.querySelectorAll('[data-testid="howto-card"]').forEach((c) => expect(c).toHaveAttribute('aria-hidden', 'true'))
      expect(screen.getByRole('button', { name: 'Chat SuikaBot' })).toBeInTheDocument()
    })

    it('brings a back card to the front when it is clicked', () => {
      render(<HowTo />)
      fireEvent.click(document.querySelectorAll('[data-testid="howto-card"]')[2])
      expect(screen.getByRole('tab', { name: 'Stiker' })).toHaveAttribute('aria-selected', 'true')
      expect(activeCard()).toHaveTextContent('Langkah 3')
    })

    it('switches step on click and with arrow keys', () => {
      render(<HowTo />)
      fireEvent.click(screen.getByRole('tab', { name: 'Stiker' }))
      expect(screen.getByRole('tab', { name: 'Stiker' })).toHaveAttribute('aria-selected', 'true')
      fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' })
      const channelTab = screen.getByRole('tab', { name: 'Channel' })
      expect(channelTab).toHaveAttribute('aria-selected', 'true')
      expect(channelTab).toHaveFocus()
      fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' })
      expect(screen.getByRole('tab', { name: 'Ping' })).toHaveAttribute('aria-selected', 'true')
    })

    it('links the channel step to the real WhatsApp Channel', () => {
      render(<HowTo />)
      fireEvent.click(screen.getByRole('tab', { name: 'Channel' }))
      const link = screen.getByRole('link', { name: 'Gabung Channel' })
      expect(link).toHaveAttribute('href', links.channel)
      expect(link).toHaveAttribute('target', '_blank')
    })
  })
})
