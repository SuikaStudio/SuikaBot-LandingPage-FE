import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Bot, BotList, Identities } from '@/lib/api/types'
import { formatNumber } from '@/lib/format'

vi.hoisted(() => {
  process.env.__NEXT_TRAILING_SLASH = 'true'
})

const getBots = vi.fn<() => Promise<BotList>>()
const getIdentities = vi.fn<() => Promise<Identities>>()
vi.mock('@/lib/api/client', () => ({ getBots: () => getBots(), getIdentities: () => getIdentities() }))
vi.mock('@/lib/track', () => ({ track: vi.fn() }))

import { Hero } from '@/components/hero/Hero'

const bot = (id: string, status: boolean, reason: string | null = null): Bot => ({
  name: 'B', status, reason, bot_id: id, created_at: '2024-01-01',
})
const bots: BotList = {
  list: [bot('628111', true), bot('628222', true), bot('628333', false), bot('628444', true, 'banned')],
  active: bot('628111', true),
  version: '2.4.1',
}
const ids: Identities = { total: 12345, personal: 10000, group: 2345 }

beforeEach(() => {
  getBots.mockReset()
  getIdentities.mockReset()
})

describe('Hero', () => {
  beforeEach(() => {
    getBots.mockResolvedValue(bots)
    getIdentities.mockResolvedValue(ids)
  })

  it('renders heading, label, CTAs and lead', () => {
    render(<Hero />)
    const h1 = screen.getAllByRole('heading', { level: 1 })
    expect(h1).toHaveLength(1)
    expect(h1[0]).toHaveTextContent('Ketik perintah, SuikaBot langsung membalas.')
    expect(screen.getByText('Bot WhatsApp · by Suika Studio')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Chat SuikaBot' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Lihat commands' })).toHaveAttribute('href', '/commands/')
    expect(
      screen.getByText('Simpan nomornya, ketik perintah, bot langsung membalas. Bisa di chat pribadi maupun grup.'),
    ).toBeInTheDocument()
  })

  it('keeps the aura and phone out of the first frame, then fades them in after load', async () => {
    render(<Hero />)
    const decor = () => [screen.getByTestId('aura').parentElement!, screen.getByTestId('chat-simulation').parentElement!]
    for (const el of decor()) expect(el).toHaveAttribute('data-on', 'false')
    await waitFor(() => {
      for (const el of decor()) expect(el).toHaveAttribute('data-on', 'true')
    })
  })

  it('toggles pause and forwards it to background and chat', async () => {
    render(<Hero />)
    const bg = screen.getByTestId('aura')
    const chat = screen.getByTestId('chat-simulation')
    expect(bg).toHaveAttribute('data-paused', 'false')
    expect(chat).toHaveAttribute('data-paused', 'false')
    await userEvent.click(screen.getByRole('button', { name: 'Jeda animasi' }))
    expect(bg).toHaveAttribute('data-paused', 'true')
    expect(chat).toHaveAttribute('data-paused', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Lanjutkan animasi' }))
    expect(bg).toHaveAttribute('data-paused', 'false')
  })

  it('shows real users, version and online count', async () => {
    render(<Hero />)
    const row = await screen.findByTestId('hero-info')
    expect(row).toHaveTextContent(`${formatNumber(12345)} pengguna`)
    expect(row).toHaveTextContent('versi 2.4.1')
    expect(row).toHaveTextContent('2 nomor online')
  })

  it('renders no info row when the bots request fails', async () => {
    getBots.mockRejectedValue(new Error('x'))
    render(<Hero />)
    await new Promise((r) => setTimeout(r, 20))
    expect(screen.queryByTestId('hero-info')).toBeNull()
    expect(screen.queryByText(/pengguna/)).toBeNull()
  })

  it('renders no info row when the identities request fails', async () => {
    getIdentities.mockRejectedValue(new Error('x'))
    render(<Hero />)
    await new Promise((r) => setTimeout(r, 20))
    expect(screen.queryByTestId('hero-info')).toBeNull()
  })

  it('renders no info row while loading', () => {
    getBots.mockReturnValue(new Promise(() => {}))
    render(<Hero />)
    expect(screen.queryByTestId('hero-info')).toBeNull()
  })
})
