import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BotList, Testimonial } from '@/lib/api/types'
import { resetBotCache } from '@/components/cta/useChatOpener'

const getTestimonials = vi.fn<() => Promise<Testimonial[]>>()
const getBots = vi.fn<() => Promise<BotList>>()
vi.mock('@/lib/api/client', () => ({ getTestimonials: () => getTestimonials(), getBots: () => getBots() }))
vi.mock('@/lib/track', () => ({ track: vi.fn() }))

import { Testimonials } from '@/components/home/Testimonials'

const t = (id: string, name: string): Testimonial => ({
  id, name, label: 'Pengguna grup', message: `Pesan dari ${name}`, created_at: '2026-11-02T10:00:00Z',
})
const online: BotList = {
  list: [{ name: 'B', status: true, reason: null, bot_id: '628111', created_at: '2024-01-01' }],
  active: null,
  version: null,
}

const originalMatch = window.matchMedia
function stubMedia({ reduce, tall = false }: { reduce: boolean; tall?: boolean }) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes('reduce') ? reduce : query.includes('min-height: 1000px') ? tall : false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

beforeEach(() => {
  getTestimonials.mockReset()
  getBots.mockReset()
  getBots.mockResolvedValue(online)
  resetBotCache()
})
afterEach(() => {
  vi.restoreAllMocks()
  window.matchMedia = originalMatch
})

describe('Testimonials', () => {
  it('shows the invitation and opens chat with .feedback when empty', async () => {
    getTestimonials.mockResolvedValue([])
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    render(<Testimonials />)
    expect(
      await screen.findByText('Kirim .feedback di SuikaBot, pesan terpilih bisa tampil di sini.'),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Kirim feedback' }))
    await vi.waitFor(() => expect(open).toHaveBeenCalled())
    expect(open.mock.calls[0][0]).toBe('https://wa.me/628111?text=.feedback%20')
  })

  it('shows name, label and message, with a pause control for the moving rows', async () => {
    stubMedia({ reduce: false })
    getTestimonials.mockResolvedValue([t('1', 'Rani'), t('2', 'Budi')])
    render(<Testimonials />)
    expect((await screen.findAllByText('Rani')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Pengguna grup').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Pesan dari Rani').length).toBeGreaterThan(0)
    await userEvent.click(screen.getByRole('button', { name: 'Jeda testimoni' }))
    expect(screen.getByRole('button', { name: 'Putar testimoni' })).toBeInTheDocument()
    expect(document.querySelector('.tm-wall')).toHaveAttribute('data-paused', 'true')
  })

  it('keeps the loop copy away from screen readers so each message is read once', async () => {
    stubMedia({ reduce: false })
    getTestimonials.mockResolvedValue([t('1', 'Rani'), t('2', 'Budi'), t('3', 'Sari')])
    render(<Testimonials />)
    const all = await screen.findAllByText('Pesan dari Rani')
    expect(all).toHaveLength(2)
    expect(all.filter((el) => !el.closest('[aria-hidden="true"]'))).toHaveLength(1)
  })

  it('shows still, scrollable rows without a loop or pause button under reduced motion', async () => {
    stubMedia({ reduce: true })
    getTestimonials.mockResolvedValue([t('1', 'Rani'), t('2', 'Budi')])
    render(<Testimonials />)
    expect(await screen.findAllByText('Pesan dari Rani')).toHaveLength(1)
    expect(screen.queryByRole('button', { name: 'Jeda testimoni' })).toBeNull()
  })

  it('uses two rows, and a third on tall portrait screens', async () => {
    const items = [t('1', 'A'), t('2', 'B'), t('3', 'C'), t('4', 'D'), t('5', 'E'), t('6', 'F')]
    stubMedia({ reduce: false })
    getTestimonials.mockResolvedValue(items)
    const { unmount } = render(<Testimonials />)
    await screen.findAllByText('Pesan dari A')
    expect(document.querySelectorAll('.tm-row')).toHaveLength(2)
    unmount()

    stubMedia({ reduce: false, tall: true })
    render(<Testimonials />)
    await screen.findAllByText('Pesan dari A')
    const rows = [...document.querySelectorAll('.tm-row')]
    expect(rows.map((row) => row.getAttribute('data-dir'))).toEqual(['left', 'right', 'left'])
  })

  it('shows a skeleton while loading', () => {
    getTestimonials.mockReturnValue(new Promise(() => {}))
    render(<Testimonials />)
    expect(screen.getByRole('status')).toHaveTextContent('Memuat testimoni')
  })

  it('shows the error state with retry', async () => {
    getTestimonials.mockRejectedValue(new Error('x'))
    render(<Testimonials />)
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    getTestimonials.mockResolvedValue([t('1', 'Rani')])
    await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect((await screen.findAllByText('Rani')).length).toBeGreaterThan(0)
  })
})
