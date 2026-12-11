import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Bot, BotList } from '@/lib/api/types'

// next/link strips the trailing slash unless this build flag is set, as next.config.ts does.
vi.hoisted(() => {
  process.env.__NEXT_TRAILING_SLASH = 'true'
})

const getBots = vi.fn<() => Promise<BotList>>()
const track = vi.fn()
vi.mock('@/lib/api/client', () => ({ getBots: () => getBots() }))
vi.mock('@/lib/track', () => ({ track: (...a: unknown[]) => track(...a) }))

import { ChatCta, resetBotCache } from '@/components/cta/ChatCta'

const bot = (id: string, status = true): Bot => ({ name: 'B', status, reason: null, bot_id: id, created_at: '2024-01-01' })
const online: BotList = { list: [bot('628111')], active: bot('628111'), version: null }
const offline: BotList = { list: [bot('628111', false)], active: null, version: null }

let open: ReturnType<typeof vi.fn>
beforeEach(() => {
  resetBotCache()
  getBots.mockReset()
  track.mockReset()
  open = vi.fn()
  vi.stubGlobal('open', open)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('ChatCta', () => {
  it('opens WhatsApp once when an online bot exists', async () => {
    getBots.mockResolvedValue(online)
    render(<ChatCta location="hero" variant="primary" />)
    await userEvent.click(screen.getByRole('button', { name: 'Chat SuikaBot' }))
    expect(open).toHaveBeenCalledTimes(1)
    expect(open).toHaveBeenCalledWith('https://wa.me/628111?text=.menu', '_blank', 'noopener')
    expect(track).toHaveBeenCalledWith('chat_cta_click', { location: 'hero', result: 'opened' })
  })

  it('shows the dialog when all bots are offline, Escape closes and restores focus', async () => {
    getBots.mockResolvedValue(offline)
    render(<ChatCta location="navbar" variant="pill" />)
    const btn = screen.getByRole('button', { name: 'Chat SuikaBot' })
    await userEvent.click(btn)
    expect(open).not.toHaveBeenCalled()
    const dialog = await screen.findByRole('dialog')
    expect(screen.getByRole('heading', { name: 'Semua nomor SuikaBot sedang tidak aktif' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /status/i })).toHaveAttribute('href', '/status/')
    expect(screen.getByRole('link', { name: /channel/i })).toHaveAttribute('href', expect.stringContaining('whatsapp.com/channel/'))
    expect(track).toHaveBeenCalledWith('chat_cta_click', { location: 'navbar', result: 'no_bot' })
    const focusSpy = vi.spyOn(btn, 'focus')
    let openWhenFocused: boolean | null = null
    focusSpy.mockImplementation(() => { openWhenFocused = (dialog as HTMLDialogElement).open })
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(focusSpy).toHaveBeenCalled()
    expect(openWhenFocused).toBe(false)
    expect((dialog as HTMLDialogElement).open).toBe(false)
    expect(dialog).toBeInTheDocument()
  })

  it('returns real focus to the trigger after Escape', async () => {
    getBots.mockResolvedValue(offline)
    render(<ChatCta location="navbar" variant="pill" />)
    const btn = screen.getByRole('button', { name: 'Chat SuikaBot' })
    await userEvent.click(btn)
    const dialog = await screen.findByRole('dialog')
    fireEvent.keyDown(dialog, { key: 'Escape' })
    expect(btn).toHaveFocus()
  })

  it('shows the no-bot copy, not the error copy, when all numbers are offline', async () => {
    getBots.mockResolvedValue(offline)
    render(<ChatCta location="hero" variant="primary" />)
    await userEvent.click(screen.getByRole('button', { name: 'Chat SuikaBot' }))
    expect(await screen.findByRole('heading', { name: 'Semua nomor SuikaBot sedang tidak aktif' })).toBeInTheDocument()
    expect(screen.queryByText('Status nomor belum bisa dicek')).toBeNull()
  })

  it('preloads bot data on mount with one shared request across instances', async () => {
    getBots.mockResolvedValue(online)
    render(<><ChatCta location="hero" variant="primary" /><ChatCta location="navbar" variant="pill" /></>)
    await act(async () => {})
    expect(getBots).toHaveBeenCalledTimes(1)
  })

  it('waits for pending data and opens once on double click', async () => {
    let resolve!: (v: BotList) => void
    getBots.mockReturnValue(new Promise((r) => (resolve = r)))
    render(<ChatCta location="hero" variant="primary" />)
    const btn = screen.getByRole('button', { name: 'Chat SuikaBot' })
    fireEvent.click(btn)
    fireEvent.click(btn)
    expect(open).not.toHaveBeenCalled()
    await act(async () => resolve(online))
    expect(open).toHaveBeenCalledTimes(1)
  })

  it('falls back to the dialog with result error after 3 seconds', async () => {
    vi.useFakeTimers()
    getBots.mockReturnValue(new Promise(() => {}))
    render(<ChatCta location="hero" variant="primary" />)
    fireEvent.click(screen.getByRole('button', { name: 'Chat SuikaBot' }))
    await act(async () => { await vi.advanceTimersByTimeAsync(3001) })
    expect(open).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Status nomor belum bisa dicek' })).toBeInTheDocument()
    expect(track).toHaveBeenCalledWith('chat_cta_click', { location: 'hero', result: 'error' })
  })

  it('shows the dialog with result error when the API fails, and retries on next click', async () => {
    getBots.mockRejectedValue(new Error('x'))
    render(<ChatCta location="hero" variant="primary" />)
    await userEvent.click(screen.getByRole('button', { name: 'Chat SuikaBot' }))
    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Status nomor belum bisa dicek' })).toBeInTheDocument()
    expect(track).toHaveBeenCalledWith('chat_cta_click', { location: 'hero', result: 'error' })
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    getBots.mockResolvedValue(online)
    await userEvent.click(screen.getByRole('button', { name: 'Chat SuikaBot' }))
    expect(open).toHaveBeenCalledTimes(1)
  })
})
