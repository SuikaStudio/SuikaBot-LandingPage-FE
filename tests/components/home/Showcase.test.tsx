import { act, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Showcase, slides } from '@/components/home/Showcase'

const originalMatch = window.matchMedia
const originalIO = globalThis.IntersectionObserver

function stubPinned(pinned: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: pinned,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

let ioCallback: IntersectionObserverCallback | null = null
const observed: Element[] = []

beforeEach(() => {
  observed.length = 0
  globalThis.IntersectionObserver = class {
    constructor(cb: IntersectionObserverCallback) {
      ioCallback = cb
    }
    observe(el: Element) {
      observed.push(el)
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
    ioCallback?.([{ isIntersecting: true, target: observed.find((el) => (el as HTMLElement).dataset.index === String(i)) } as IntersectionObserverEntry], {} as IntersectionObserver)
  })

describe('Showcase', () => {
  it('uses real command facts and no em dash', () => {
    expect(slides.map((s) => s.id)).toEqual(['stiker', 'unduh', 'grup', 'traktir', 'feedback'])
    const text = JSON.stringify(slides.map(({ title, body, commands }) => ({ title, body, commands })))
    expect(text).toContain('22 platform')
    expect(text).toContain('7 detik')
    expect(text).toContain('20 MB')
    expect(text).toContain('.feedback')
    expect(text).toContain('Midtrans')
    expect(text).not.toContain('\u2014')
  })

  it('pins and advances the active slide as markers cross the viewport middle', () => {
    stubPinned(true)
    render(<Showcase />)
    const items = screen.getAllByTestId('showcase-slide')
    expect(items).toHaveLength(5)
    expect(items[0]).toHaveAttribute('data-active', 'true')
    enter(3)
    expect(items[3]).toHaveAttribute('data-active', 'true')
    expect(items[0]).toHaveAttribute('data-active', 'false')
    expect(screen.getByRole('button', { name: 'Slide 4: Traktir' })).toHaveAttribute('aria-current', 'step')
  })

  it('progress buttons scroll to their slide', () => {
    stubPinned(true)
    render(<Showcase />)
    screen.getByRole('button', { name: 'Slide 2: Unduh' }).click()
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledTimes(1)
  })

  it('renders a plain list with every slide visible under reduced motion or short screens', () => {
    stubPinned(false)
    render(<Showcase />)
    const items = screen.getAllByTestId('showcase-slide')
    expect(items).toHaveLength(5)
    items.forEach((el) => expect(el).not.toHaveAttribute('data-active'))
    expect(screen.queryByRole('button', { name: /Slide/ })).toBeNull()
    const section = screen.getByRole('region', { name: 'Yang bisa SuikaBot lakukan' })
    expect(within(section).getByRole('link', { name: 'Lihat semua command' })).toHaveAttribute('href', expect.stringMatching(/^\/commands\/?$/))
  })
})
