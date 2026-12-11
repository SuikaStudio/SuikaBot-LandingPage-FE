import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CommandsData } from '@/lib/api/types'
import { getSnapshot } from '@/lib/commands-snapshot'

const getCommands = vi.fn()
const openChat = vi.fn()
vi.mock('@/lib/api/client', () => ({ getCommands: (...a: unknown[]) => getCommands(...a), getBots: vi.fn() }))
vi.mock('@/components/cta/OpenChatButton', () => ({
  OpenChatButton: ({ text, label }: { text: string; label: string }) => (
    <button type="button" onClick={() => openChat(text)}>{label}</button>
  ),
}))

import { CommandsExplorer } from '@/components/commands/CommandsExplorer'

const writeText = vi.fn().mockResolvedValue(undefined)

beforeEach(() => {
  getCommands.mockReset()
  getCommands.mockReturnValue(new Promise(() => {}))
  openChat.mockReset()
  writeText.mockClear()
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  window.history.replaceState(null, '', '/commands/')
})

describe('CommandsExplorer', () => {
  it('renders all snapshot commands initially', () => {
    render(<CommandsExplorer initial={getSnapshot()} />)
    expect(screen.getAllByRole('listitem').filter((li) => li.dataset.command)).toHaveLength(5)
  })

  it('filters by typing and updates the URL', async () => {
    const user = userEvent.setup()
    const spy = vi.spyOn(window.history, 'replaceState')
    render(<CommandsExplorer initial={getSnapshot()} />)
    await user.type(screen.getByRole('searchbox'), 'tiktok')
    const items = screen.getAllByRole('listitem').filter((li) => li.dataset.command)
    expect(items.map((li) => li.dataset.command)).toEqual(['.download'])
    expect(spy).toHaveBeenLastCalledWith(null, '', '/commands/?q=tiktok')
  })

  it('shows the empty message for zero results', async () => {
    const user = userEvent.setup()
    render(<CommandsExplorer initial={getSnapshot()} />)
    await user.type(screen.getByRole('searchbox'), 'zzzzqq')
    expect(screen.getByText('Command tidak ditemukan')).toBeInTheDocument()
  })

  it('reads filters from the URL after mount and ignores invalid ones', async () => {
    window.history.replaceState(null, '', '/commands/?kategori=sticker')
    render(<CommandsExplorer initial={getSnapshot()} />)
    await waitFor(() => expect(screen.getAllByRole('listitem').filter((li) => li.dataset.command)).toHaveLength(1))
    window.history.replaceState(null, '', '/commands/?kategori=xyz&tempat=abc')
    cleanupAndRender()
    expect(screen.getAllByRole('listitem').filter((li) => li.dataset.command)).toHaveLength(5)
  })

  it('expands a card with platforms, options and limits', async () => {
    const user = userEvent.setup()
    render(<CommandsExplorer initial={getSnapshot()} />)
    const item = document.querySelector('[data-command=".download"]') as HTMLElement
    const toggle = within(item).getByRole('button', { expanded: false })
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(within(item).getAllByTestId('platform')).toHaveLength(22)
    expect(within(item).getByText('--audio')).toBeInTheDocument()
    expect(within(item).getByText('Maksimal ukuran file 20 MB')).toBeInTheDocument()
  })

  it('copies the command name', async () => {
    const user = userEvent.setup()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    render(<CommandsExplorer initial={getSnapshot()} />)
    const item = document.querySelector('[data-command=".download"]') as HTMLElement
    await user.click(within(item).getByRole('button', { name: /Salin/ }))
    expect(writeText).toHaveBeenCalledWith('.download')
    expect(await within(item).findByText('Tersalin')).toBeInTheDocument()
  })

  it('opens the chat with the command name', async () => {
    const user = userEvent.setup()
    render(<CommandsExplorer initial={getSnapshot()} />)
    const item = document.querySelector('[data-command=".download"]') as HTMLElement
    await user.click(within(item).getByRole('button', { name: 'Coba di WhatsApp' }))
    expect(openChat).toHaveBeenCalledWith('.download')
  })

  it('replaces the list when the browser fetch returns different data', async () => {
    const fresh: CommandsData = { updated_at: null, categories: [], commands: [{ ...getSnapshot().commands[0], name: '.baru' }] }
    getCommands.mockResolvedValue(fresh)
    render(<CommandsExplorer initial={getSnapshot()} />)
    await waitFor(() => expect(document.querySelector('[data-command=".baru"]')).not.toBeNull())
    expect(document.querySelectorAll('[data-command]')).toHaveLength(1)
  })

  it('keeps the snapshot when the fetch fails or returns an empty list', async () => {
    getCommands.mockRejectedValue(new Error('x'))
    const { unmount } = render(<CommandsExplorer initial={getSnapshot()} />)
    await waitFor(() => expect(getCommands).toHaveBeenCalled())
    expect(document.querySelectorAll('[data-command]')).toHaveLength(5)
    expect(screen.queryByRole('alert')).toBeNull()
    unmount()
    getCommands.mockResolvedValue({ updated_at: null, categories: [], commands: [] })
    render(<CommandsExplorer initial={getSnapshot()} />)
    await waitFor(() => expect(getCommands).toHaveBeenCalledTimes(2))
    expect(document.querySelectorAll('[data-command]')).toHaveLength(5)
  })
})

function cleanupAndRender() {
  document.body.innerHTML = ''
  render(<CommandsExplorer initial={getSnapshot()} />)
}
