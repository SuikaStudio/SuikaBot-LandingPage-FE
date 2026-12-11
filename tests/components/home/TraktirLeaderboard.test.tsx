import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BotList, Traktir, TraktirEntry } from '@/lib/api/types'
import { resetBotCache } from '@/components/cta/useChatOpener'

const getTraktir = vi.fn<(limit?: number) => Promise<Traktir>>()
const getBots = vi.fn<() => Promise<BotList>>()
vi.mock('@/lib/api/client', () => ({ getTraktir: (l?: number) => getTraktir(l), getBots: () => getBots() }))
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
    const podium = await screen.findByTestId('traktir-podium')
    expect(podium.querySelectorAll('li')).toHaveLength(3)
    expect(podium).toHaveTextContent('Donatur 1')
    expect(podium).toHaveTextContent('Rp150.000')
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
    expect(screen.queryByTestId('traktir-podium')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Traktir SuikaBot' }))
    await vi.waitFor(() => expect(open).toHaveBeenCalled())
    expect(open.mock.calls[0][0]).toBe(`https://wa.me/628111?text=${encodeURIComponent(TRAKTIR_COMMAND)}`)
    expect(TRAKTIR_COMMAND).toBe('.traktir')
  })

  it('shows the error state', async () => {
    getTraktir.mockRejectedValue(new Error('x'))
    render(<TraktirLeaderboard />)
    expect(await screen.findByRole('alert')).toBeInTheDocument()
  })
})
