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

beforeEach(() => {
  getTestimonials.mockReset()
  getBots.mockReset()
  getBots.mockResolvedValue(online)
  resetBotCache()
})
afterEach(() => vi.restoreAllMocks())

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

  it('shows name, label and message, with a pause control', async () => {
    getTestimonials.mockResolvedValue([t('1', 'Rani'), t('2', 'Budi')])
    render(<Testimonials />)
    expect(await screen.findByText('Rani')).toBeInTheDocument()
    expect(screen.getAllByText('Pengguna grup').length).toBeGreaterThan(0)
    expect(screen.getByText('Pesan dari Rani')).toBeInTheDocument()
    const pause = screen.getByRole('button', { name: 'Jeda carousel' })
    await userEvent.click(pause)
    expect(screen.getByRole('button', { name: 'Putar carousel' })).toBeInTheDocument()
  })

  it('moves between testimonials with the next and previous buttons', async () => {
    getTestimonials.mockResolvedValue([t('1', 'Rani'), t('2', 'Budi')])
    render(<Testimonials />)
    await screen.findByText('Rani')
    await userEvent.click(screen.getByRole('button', { name: 'Berikutnya' }))
    expect(screen.getByText('Budi')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Sebelumnya' }))
    expect(screen.getByText('Rani')).toBeInTheDocument()
  })

  it('shows no carousel controls for a single testimonial', async () => {
    getTestimonials.mockResolvedValue([t('1', 'Rani')])
    render(<Testimonials />)
    expect(await screen.findByText('Rani')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Jeda carousel' })).toBeNull()
  })

  it('shows the error state with retry', async () => {
    getTestimonials.mockRejectedValue(new Error('x'))
    render(<Testimonials />)
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    getTestimonials.mockResolvedValue([t('1', 'Rani')])
    await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(await screen.findByText('Rani')).toBeInTheDocument()
  })
})
