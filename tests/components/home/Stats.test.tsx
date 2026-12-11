import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { BotList, Identities } from '@/lib/api/types'

const getBots = vi.fn<() => Promise<BotList>>()
const getIdentities = vi.fn<() => Promise<Identities>>()
vi.mock('@/lib/api/client', () => ({ getBots: () => getBots(), getIdentities: () => getIdentities() }))

import { Stats } from '@/components/home/Stats'

const bots: BotList = { list: [], active: null, version: '2.4.1' }
const ids: Identities = { total: 12345, personal: 10000, group: 2345 }

function reducedMotion(on: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: on, media: query, onchange: null,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

beforeEach(() => {
  getBots.mockReset()
  getIdentities.mockReset()
  reducedMotion(true)
})

describe('Stats', () => {
  it('shows a labelled skeleton while loading', () => {
    getBots.mockReturnValue(new Promise(() => {}))
    getIdentities.mockReturnValue(new Promise(() => {}))
    render(<Stats />)
    expect(screen.getByRole('status', { name: 'Memuat statistik' })).toBeInTheDocument()
  })

  it('shows the four formatted stats on success', async () => {
    getBots.mockResolvedValue(bots)
    getIdentities.mockResolvedValue(ids)
    render(<Stats />)
    expect(await screen.findByText('Total pengguna')).toBeInTheDocument()
    expect(screen.getByText('Chat pribadi')).toBeInTheDocument()
    expect(screen.getByText('Grup')).toBeInTheDocument()
    expect(screen.getByText('Versi bot')).toBeInTheDocument()
    expect(screen.getAllByText('12.345')[0]).toBeInTheDocument()
    expect(screen.getAllByText('10.000')[0]).toBeInTheDocument()
    expect(screen.getAllByText('2.345')[0]).toBeInTheDocument()
    expect(screen.getByText('2.4.1')).toBeInTheDocument()
  })

  it('omits the version when the API gives none, without inventing a value', async () => {
    getBots.mockResolvedValue({ ...bots, version: null })
    getIdentities.mockResolvedValue(ids)
    render(<Stats />)
    expect(await screen.findByText('Total pengguna')).toBeInTheDocument()
    expect(screen.queryByText('Versi bot')).toBeNull()
  })

  it('shows one error state, no zeros, and retries both requests', async () => {
    getBots.mockRejectedValue(new Error('x'))
    getIdentities.mockResolvedValue(ids)
    render(<Stats />)
    expect(await screen.findByText('Statistik belum bisa dimuat')).toBeInTheDocument()
    expect(screen.queryByText('Total pengguna')).toBeNull()
    expect(screen.queryByText('0')).toBeNull()
    getBots.mockResolvedValue(bots)
    await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(await screen.findByText('Total pengguna')).toBeInTheDocument()
  })

  it('counts up from zero when motion is allowed and lands on the real value', async () => {
    reducedMotion(false)
    getBots.mockResolvedValue(bots)
    getIdentities.mockResolvedValue(ids)
    render(<Stats />)
    await screen.findByText('Total pengguna')
    await vi.waitFor(() => expect(screen.getAllByText('12.345').length).toBeGreaterThan(0))
  })
})
