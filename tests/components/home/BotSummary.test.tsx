import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Bot, BotList } from '@/lib/api/types'

vi.hoisted(() => {
  process.env.__NEXT_TRAILING_SLASH = 'true'
})
const getBots = vi.fn<() => Promise<BotList>>()
vi.mock('@/lib/api/client', () => ({ getBots: () => getBots() }))

import { BotSummary } from '@/components/home/BotSummary'

const bot = (id: string, status: boolean, reason: string | null = null): Bot => ({
  name: 'B', status, reason, bot_id: id, created_at: '2024-01-01',
})

beforeEach(() => {
  getBots.mockReset()
})

describe('BotSummary', () => {
  it('shows the online count and links to /status/', async () => {
    getBots.mockResolvedValue({
      list: [bot('1', true), bot('2', true), bot('3', false), bot('4', true, 'Banned')],
      active: null,
      version: null,
    })
    render(<BotSummary />)
    expect(await screen.findByText('2 nomor online')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /status/i })).toHaveAttribute('href', '/status/')
  })

  it('says so plainly when no number is online', async () => {
    getBots.mockResolvedValue({ list: [bot('1', false)], active: null, version: null })
    render(<BotSummary />)
    expect(await screen.findByText('Belum ada nomor yang online')).toBeInTheDocument()
  })

  it('shows only the status link on error', async () => {
    getBots.mockRejectedValue(new Error('x'))
    render(<BotSummary />)
    await vi.waitFor(() => expect(screen.queryByRole('status')).toBeNull())
    expect(screen.getByRole('link', { name: /status/i })).toHaveAttribute('href', '/status/')
    expect(screen.queryByText(/nomor online/)).toBeNull()
    expect(screen.queryByText(/^0/)).toBeNull()
  })
})
