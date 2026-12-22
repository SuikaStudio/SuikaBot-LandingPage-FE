import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Bot, BotList } from '@/lib/api/types'

const getBots = vi.fn<() => Promise<BotList>>()
const track = vi.fn()
vi.mock('@/lib/api/client', () => ({ getBots: () => getBots() }))
vi.mock('@/lib/track', () => ({ track: (...a: unknown[]) => track(...a) }))

import { StatusBoard } from '@/components/status/StatusBoard'

const bot = (name: string, id: string, status: boolean, reason: string | null = null): Bot => ({
  name, status, reason, bot_id: id, created_at: '2024-01-01',
})

const data: BotList = {
  list: [
    bot('Suika 1', '6281234567890@s.whatsapp.net', true),
    bot('Suika 2', '6289999999999', false, 'Maintenance'),
    bot('Suika 3', '6285555555555', false, 'Banned by WA'),
    bot('Suika 4', '6286666666666', true, 'Backup'),
    bot('Suika 5', '6287777777777', false, '-'),
  ],
  active: bot('Suika 1', '6281234567890', true),
  version: '3.2.1',
}

beforeEach(() => {
  getBots.mockReset()
  track.mockReset()
  vi.stubGlobal('open', vi.fn())
})
afterEach(() => vi.unstubAllEnvs())

const card = (name: string) => screen.getByRole('listitem', { name })

describe('StatusBoard', () => {
  it('without an API hides the refresh time and the reload button', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    getBots.mockResolvedValue(data)
    render(<StatusBoard />)
    expect(await screen.findByRole('listitem', { name: 'Suika 1' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Muat ulang' })).toBeNull()
    expect(screen.queryByText(/Diperbarui pukul/)).toBeNull()
  })

  it('shows state text, masked number, reason, version, main label', async () => {
    getBots.mockResolvedValue(data)
    const { container } = render(<StatusBoard />)
    expect(await screen.findByText('Suika 1')).toBeInTheDocument()
    expect(within(card('Suika 1')).getByText('Online')).toBeInTheDocument()
    expect(within(card('Suika 2')).getByText('Offline')).toBeInTheDocument()
    expect(within(card('Suika 3')).getByText('Banned')).toBeInTheDocument()
    expect(within(card('Suika 4')).getByText('Backup')).toBeInTheDocument()
    expect(within(card('Suika 1')).getByText('62812****890')).toBeInTheDocument()
    expect(container.textContent).not.toContain('6281234567890')
    expect(within(card('Suika 2')).getByText(/Maintenance/)).toBeInTheDocument()
    expect(within(card('Suika 5')).queryByText(/Alasan/)).toBeNull()
    expect(within(card('Suika 1')).getByText('Nomor utama')).toBeInTheDocument()
    expect(within(card('Suika 2')).queryByText('Nomor utama')).toBeNull()
    expect(screen.getAllByText(/3\.2\.1/).length).toBeGreaterThan(0)
    expect(container.querySelectorAll('svg[aria-hidden="true"]').length).toBeGreaterThanOrEqual(5)
    expect(container.textContent).not.toContain('\u2014')
  })

  it('Chat button only for online bots and tracks the click', async () => {
    getBots.mockResolvedValue(data)
    render(<StatusBoard />)
    await screen.findByText('Suika 1')
    expect(screen.getAllByRole('link', { name: /^Chat/ })).toHaveLength(1)
    const link = within(card('Suika 1')).getByRole('link', { name: /^Chat/ })
    expect(link).toHaveAttribute('href', 'https://wa.me/6281234567890?text=.menu')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    await userEvent.click(link)
    expect(track).toHaveBeenCalledWith('status_chat_click', expect.any(Object))
    expect(within(card('Suika 2')).queryByRole('link', { name: /^Chat/ })).toBeNull()
  })

  it('shows update time and reload button calls the loader again', async () => {
    getBots.mockResolvedValue(data)
    render(<StatusBoard />)
    await screen.findByText('Suika 1')
    expect(screen.getByText(/Diperbarui pukul \d{2}\.\d{2}/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Muat ulang' }))
    await vi.waitFor(() => expect(getBots).toHaveBeenCalledTimes(2))
  })

  it('error shows message, retry and channel link', async () => {
    getBots.mockRejectedValue(new Error('x'))
    render(<StatusBoard />)
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Coba lagi' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Channel/ })).toHaveAttribute(
      'href',
      'https://www.whatsapp.com/channel/0029VaNiu6g3bbV7077Sb429',
    )
  })

  it('empty list shows the empty text', async () => {
    getBots.mockResolvedValue({ list: [], active: null, version: null })
    render(<StatusBoard />)
    expect(await screen.findByText('Belum ada nomor SuikaBot yang terdaftar.')).toBeInTheDocument()
  })

  it('keeps data and shows a notice when a refresh fails', async () => {
    getBots.mockResolvedValueOnce(data).mockRejectedValueOnce(new Error('x'))
    render(<StatusBoard />)
    await screen.findByText('Suika 1')
    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Muat ulang' }))
    })
    expect(await screen.findByText('Gagal memperbarui, menampilkan data terakhir.')).toBeInTheDocument()
    expect(screen.getByText('Suika 1')).toBeInTheDocument()
  })
})
