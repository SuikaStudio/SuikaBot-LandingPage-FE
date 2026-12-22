import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BotList, Identities } from '@/lib/api/types'

const getBots = vi.fn<() => Promise<BotList>>()
const getIdentities = vi.fn<() => Promise<Identities>>()
vi.mock('@/lib/api/client', () => ({ getBots: () => getBots(), getIdentities: () => getIdentities() }))

import { Stats, glitchFrame } from '@/components/home/Stats'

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
afterEach(() => vi.unstubAllEnvs())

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

  it('without an API shows glitched placeholders, never calls the API, and says the data is not there yet', () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    render(<Stats />)
    expect(getBots).not.toHaveBeenCalled()
    expect(getIdentities).not.toHaveBeenCalled()
    expect(screen.getByText('Total pengguna')).toBeInTheDocument()
    expect(screen.getByText('Versi bot')).toBeInTheDocument()
    expect(screen.getAllByText('Belum tersedia')).toHaveLength(4)
    expect(screen.getByText('Angka aslinya menyusul begitu datanya siap.')).toBeInTheDocument()
  })

  it('keeps cycling random characters while visible, and the pause button stops it', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    reducedMotion(false)
    const { container } = render(<Stats />)
    const first = () => container.querySelector('.stat-glitch')!.textContent
    expect(first()).toBe('a8#k')
    await vi.waitFor(() => expect(first()).not.toBe('a8#k'))
    const seen = new Set<string>()
    await vi.waitFor(() => {
      seen.add(first()!)
      expect(seen.size).toBeGreaterThan(3)
    })
    expect(first()!.length).toBeGreaterThanOrEqual(2)
    expect(first()!.length).toBeLessThanOrEqual(5)
    await userEvent.click(screen.getByRole('button', { name: 'Jeda animasi' }))
    const frozen = first()
    await new Promise((r) => setTimeout(r, 300))
    expect(first()).toBe(frozen)
    expect(screen.getByRole('button', { name: 'Lanjutkan animasi' })).toBeInTheDocument()
  })

  it('stays still with no pause button when reduced motion is on', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    const { container } = render(<Stats />)
    await new Promise((r) => setTimeout(r, 300))
    expect(container.querySelector('.stat-glitch')!.textContent).toBe('a8#k')
    expect(screen.queryByRole('button', { name: 'Jeda animasi' })).toBeNull()
  })

  it('glitch frames are 2 to 5 characters and include censor-style variants', () => {
    const modes = new Set<string>()
    for (let i = 0; i < 2000; i++) {
      const f = glitchFrame()
      expect(f.text.length).toBeGreaterThanOrEqual(2)
      expect(f.text.length).toBeLessThanOrEqual(5)
      modes.add(f.mode)
      if (f.mode === 'blocks') expect(f.text).toMatch(/^[█▓▒░]+$/)
      if (f.mode === 'stars') expect(f.text).toMatch(/^[*#]+$/)
    }
    expect([...modes].sort()).toEqual(['blocks', 'mixed', 'noise', 'redact', 'shift', 'stars'])
  })
})
