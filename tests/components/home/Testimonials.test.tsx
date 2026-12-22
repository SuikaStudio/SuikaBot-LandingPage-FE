import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BotList, Testimonial } from '@/lib/api/types'
import { resetBotCache } from '@/components/cta/useChatOpener'

const getBots = vi.fn<() => Promise<BotList>>()
vi.mock('@/lib/api/client', () => ({ getBots: () => getBots() }))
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
  getBots.mockReset()
  getBots.mockResolvedValue(online)
  resetBotCache()
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  window.matchMedia = originalMatch
})

describe('Testimonials', () => {
  it('shows the invitation and opens chat with .feedback when empty', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    render(<Testimonials items={[]} />)
    expect(
      screen.getByText('Kirim .feedback di SuikaBot, pesan terpilih bisa tampil di sini.'),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Kirim feedback' }))
    await vi.waitFor(() => expect(open).toHaveBeenCalled())
    expect(open.mock.calls[0][0]).toBe('https://wa.me/628111?text=.feedback%20')
  })

  it('without an API opens the fixed bot number right away', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    render(<Testimonials items={[]} />)
    await userEvent.click(screen.getByRole('button', { name: 'Kirim feedback' }))
    expect(getBots).not.toHaveBeenCalled()
    expect(open.mock.calls[0][0]).toBe('https://wa.me/6285117846646?text=.feedback%20')
  })

  it('shows name, label and message in the first render, with a pause control for the moving rows', async () => {
    stubMedia({ reduce: false })
    render(<Testimonials items={[t('1', 'Rani'), t('2', 'Budi')]} />)
    expect(screen.getAllByText('Rani').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Pengguna grup').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Pesan dari Rani').length).toBeGreaterThan(0)
    await userEvent.click(screen.getByRole('button', { name: 'Jeda testimoni' }))
    expect(screen.getByRole('button', { name: 'Lanjutkan testimoni' })).toBeInTheDocument()
    expect(document.querySelector('.tm-wall')).toHaveAttribute('data-paused', 'true')
  })

  it('has no loading or error state', () => {
    render(<Testimonials items={[t('1', 'Rani')]} />)
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('keeps the loop copy away from screen readers so each message is read once', () => {
    stubMedia({ reduce: false })
    render(<Testimonials items={[t('1', 'Rani'), t('2', 'Budi'), t('3', 'Sari')]} />)
    const all = screen.getAllByText('Pesan dari Rani')
    expect(all).toHaveLength(2)
    expect(all.filter((el) => !el.closest('[aria-hidden="true"]'))).toHaveLength(1)
  })

  it('shows still, scrollable rows without a loop or pause button under reduced motion', () => {
    stubMedia({ reduce: true })
    render(<Testimonials items={[t('1', 'Rani'), t('2', 'Budi')]} />)
    expect(screen.getAllByText('Pesan dari Rani')).toHaveLength(1)
    expect(screen.queryByRole('button', { name: 'Jeda testimoni' })).toBeNull()
  })

  it('uses two rows, and a third on tall portrait screens', () => {
    const items = [t('1', 'A'), t('2', 'B'), t('3', 'C'), t('4', 'D'), t('5', 'E'), t('6', 'F')]
    stubMedia({ reduce: false })
    const { unmount } = render(<Testimonials items={items} />)
    expect(document.querySelectorAll('.tm-row')).toHaveLength(2)
    unmount()

    stubMedia({ reduce: false, tall: true })
    render(<Testimonials items={items} />)
    const rows = [...document.querySelectorAll('.tm-row')]
    expect(rows.map((row) => row.getAttribute('data-dir'))).toEqual(['left', 'right', 'left'])
  })
})
