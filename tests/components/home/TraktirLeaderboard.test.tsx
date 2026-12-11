import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BotList, Traktir, TraktirEntry } from '@/lib/api/types'
import { resetBotCache } from '@/components/cta/useChatOpener'

const getTraktir = vi.fn<(limit?: number) => Promise<Traktir>>()
const getBots = vi.fn<() => Promise<BotList>>()
vi.mock('@/lib/api/client', () => ({ getTraktir: (l?: number) => getTraktir(l), getBots: () => getBots() }))
vi.mock('@/lib/track', () => ({ track: vi.fn() }))

import { TRAKTIR_COMMAND, TraktirLeaderboard, avatarPlaceholder } from '@/components/home/TraktirLeaderboard'

const entry = (rank: number, name: string, total: number): TraktirEntry => ({
  rank, name, total_amount: total, count: rank,
})
const online: BotList = {
  list: [{ name: 'B', status: true, reason: null, bot_id: '628111', created_at: '2024-01-01' }],
  active: null,
  version: null,
}

beforeEach(() => {
  getTraktir.mockReset()
  getBots.mockReset()
  getBots.mockResolvedValue(online)
  resetBotCache()
})
afterEach(() => vi.restoreAllMocks())

describe('TraktirLeaderboard', () => {
  it('puts the top 3 on the podium and ranks 4 to 10 in the list', async () => {
    const items = Array.from({ length: 10 }, (_, i) => entry(i + 1, `Donatur ${i + 1}`, 150000 - i * 1000))
    getTraktir.mockResolvedValue({ updated_at: null, items })
    render(<TraktirLeaderboard />)
    await screen.findByText('Donatur 10')
    const podium = screen.getByTestId('traktir-podium')
    expect(podium.querySelectorAll('li')).toHaveLength(3)
    expect(podium).toHaveTextContent('Donatur 1')
    expect(podium).toHaveTextContent('Rp150.000')
    // Only the winner wears the crown.
    expect(screen.getAllByTestId('traktir-crown')).toHaveLength(1)
    expect(podium.querySelector('li[data-slot="filled"]')).toContainElement(screen.getByTestId('traktir-crown'))
    const list = screen.getByTestId('traktir-list')
    expect(list.querySelectorAll('li')).toHaveLength(7)
    expect(list).toHaveTextContent('Donatur 4')
    expect(list).toHaveTextContent('Donatur 10')
    expect(list).not.toHaveTextContent('Donatur 3')
    expect(getTraktir).toHaveBeenCalledWith(10)
  })

  it('shows only the invitation and button when empty, and the button opens the traktir command', async () => {
    getTraktir.mockResolvedValue({ updated_at: null, items: [] })
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    render(<TraktirLeaderboard />)
    expect(await screen.findByText(/Belum ada traktir/)).toBeInTheDocument()
    // All ten positions stay visible as open slots, none pretending to hold a name.
    expect(document.querySelectorAll('[data-slot="open"]')).toHaveLength(10)
    expect(document.querySelectorAll('[data-slot="filled"]')).toHaveLength(0)
    await userEvent.click(screen.getByRole('button', { name: 'Traktir SuikaBot' }))
    await vi.waitFor(() => expect(open).toHaveBeenCalled())
    expect(open.mock.calls[0][0]).toBe(`https://wa.me/628111?text=${encodeURIComponent(TRAKTIR_COMMAND)}`)
    expect(TRAKTIR_COMMAND).toBe('.traktir')
  })

  it('fills the ranks it has and leaves the rest open', async () => {
    const items = Array.from({ length: 5 }, (_, i) => entry(i + 1, `Donatur ${i + 1}`, 50000 - i * 5000))
    getTraktir.mockResolvedValue({ updated_at: null, items })
    render(<TraktirLeaderboard />)
    await screen.findByText('Donatur 5')
    expect(document.querySelectorAll('[data-slot="filled"]')).toHaveLength(5)
    const open = document.querySelectorAll('[data-slot="open"]')
    expect(open).toHaveLength(5)
    expect(open[0]).toHaveTextContent('6')
    expect(open[0]).toHaveTextContent('Belum ada')
  })

  it('shows a skeleton for all ten positions while loading', () => {
    getTraktir.mockReturnValue(new Promise(() => {}))
    render(<TraktirLeaderboard />)
    expect(screen.getByRole('status')).toHaveTextContent('Memuat leaderboard')
    expect(document.querySelectorAll('[data-slot="loading"]')).toHaveLength(10)
  })

  it('shows the WhatsApp photo when there is one and a placeholder otherwise', async () => {
    const photo = 'https://pps.whatsapp.net/v/budi.jpg'
    getTraktir.mockResolvedValue({ updated_at: null, items: [{ ...entry(1, 'budi', 5000), avatar_url: photo }, entry(2, 'sari', 3000)] })
    render(<TraktirLeaderboard />)
    await screen.findByText('sari')
    const imgs = [...document.querySelectorAll('[data-slot="filled"] img')]
    expect(imgs[0]).toHaveAttribute('src', photo)
    expect(imgs[1]).toHaveAttribute('src', avatarPlaceholder('sari'))
    expect(avatarPlaceholder('sari')).toBe('https://placehold.co/96x96/1a2112/b8d672/png?text=S')
    // An expired WhatsApp link falls back to the placeholder.
    fireEvent.error(imgs[0])
    expect(imgs[0]).toHaveAttribute('src', avatarPlaceholder('budi'))
  })

  it('shows the error state', async () => {
    getTraktir.mockRejectedValue(new Error('x'))
    render(<TraktirLeaderboard />)
    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })
})
