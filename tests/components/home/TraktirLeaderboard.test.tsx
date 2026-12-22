import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BotList, TraktirEntry } from '@/lib/api/types'
import { resetBotCache } from '@/components/cta/useChatOpener'

const getBots = vi.fn<() => Promise<BotList>>()
vi.mock('@/lib/api/client', () => ({ getBots: () => getBots() }))
vi.mock('@/lib/track', () => ({ track: vi.fn() }))

import { TRAKTIR_COMMAND, TraktirLeaderboard } from '@/components/home/TraktirLeaderboard'

const entry = (rank: number, name: string, total: number): TraktirEntry => ({
  rank, name, total_amount: total, count: rank,
})
const online: BotList = {
  list: [{ name: 'B', status: true, reason: null, bot_id: '628111', created_at: '2024-01-01' }],
  active: null,
  version: null,
}

beforeEach(() => {
  getBots.mockReset()
  getBots.mockResolvedValue(online)
  resetBotCache()
})
afterEach(() => vi.restoreAllMocks())

describe('TraktirLeaderboard', () => {
  it('has no loading or error state', () => {
    render(<TraktirLeaderboard data={{ updated_at: null, items: [entry(1, 'Donatur 1', 5000)] }} />)
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(document.querySelectorAll('[data-slot="loading"]')).toHaveLength(0)
  })

  it('puts the top 3 on the podium and ranks 4 to 10 in the list', () => {
    const items = Array.from({ length: 10 }, (_, i) => entry(i + 1, `Donatur ${i + 1}`, 150000 - i * 1000))
    render(<TraktirLeaderboard data={{ updated_at: null, items }} />)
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
  })

  it('shows only the invitation and button when empty, and the button opens the traktir command', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    render(<TraktirLeaderboard data={{ updated_at: null, items: [] }} />)
    expect(screen.getByText('Belum ada traktir yang tercatat. Mau jadi yang pertama?')).toBeInTheDocument()
    // All ten positions stay visible as open slots, none pretending to hold a name.
    expect(document.querySelectorAll('[data-slot="open"]')).toHaveLength(10)
    expect(document.querySelectorAll('[data-slot="filled"]')).toHaveLength(0)
    await userEvent.click(screen.getByRole('button', { name: 'Traktir SuikaBot' }))
    await vi.waitFor(() => expect(open).toHaveBeenCalled())
    expect(open.mock.calls[0][0]).toBe(`https://wa.me/628111?text=${encodeURIComponent(TRAKTIR_COMMAND)}`)
    expect(TRAKTIR_COMMAND).toBe('.traktir')
  })

  it('fills the ranks it has and leaves the rest open', () => {
    const items = Array.from({ length: 5 }, (_, i) => entry(i + 1, `Donatur ${i + 1}`, 50000 - i * 5000))
    render(<TraktirLeaderboard data={{ updated_at: null, items }} />)
    expect(document.querySelectorAll('[data-slot="filled"]')).toHaveLength(5)
    const open = document.querySelectorAll('[data-slot="open"]')
    expect(open).toHaveLength(5)
    expect(open[0]).toHaveTextContent('6')
    expect(open[0]).toHaveTextContent('Belum ada')
  })

  it('shows the WhatsApp photo when there is one and a local initial badge otherwise', () => {
    const photo = 'https://pps.whatsapp.net/v/budi.jpg'
    render(<TraktirLeaderboard data={{ updated_at: null, items: [{ ...entry(1, 'budi', 5000), avatar_url: photo }, entry(2, 'sari', 3000)] }} />)
    const rows = [...document.querySelectorAll('[data-slot="filled"]')]
    expect(rows[0].querySelector('img')).toHaveAttribute('src', photo)
    expect(rows[1].querySelector('img')).toBeNull()
    const badge = rows[1].querySelector('span[aria-hidden="true"].rounded-full')
    expect(badge).toHaveTextContent('S')
    // An expired WhatsApp link falls back to the badge.
    fireEvent.error(rows[0].querySelector('img')!)
    expect(rows[0].querySelector('img')).toBeNull()
    expect(rows[0].querySelector('span[aria-hidden="true"].rounded-full')).toHaveTextContent('B')
  })

  it('ignores a non-https avatar url', () => {
    render(<TraktirLeaderboard data={{ updated_at: null, items: [{ ...entry(1, 'budi', 5000), avatar_url: 'http://x.test/a.jpg' }] }} />)
    expect(document.querySelector('img')).toBeNull()
  })
})
