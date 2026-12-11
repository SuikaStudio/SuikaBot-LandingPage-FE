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
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(document.querySelectorAll('tr[data-command]')).toHaveLength(5)
  })

  it('filters by typing and updates the URL', async () => {
    const user = userEvent.setup()
    const spy = vi.spyOn(window.history, 'replaceState')
    render(<CommandsExplorer initial={getSnapshot()} />)
    await user.type(screen.getByRole('searchbox'), 'tiktok')
    const items = [...document.querySelectorAll<HTMLElement>('[data-command]')]
    expect(items.map((tr) => tr.dataset.command)).toEqual(['.download'])
    expect(spy).toHaveBeenLastCalledWith(null, '', '/commands/?q=tiktok')
  })

  it('shows the empty message for zero results', async () => {
    const user = userEvent.setup()
    render(<CommandsExplorer initial={getSnapshot()} />)
    await user.type(screen.getByRole('searchbox'), 'zzzzqq')
    expect(screen.getByText('Command tidak ditemukan')).toBeInTheDocument()
  })

  it('ignores invalid URL filters and lists every command', async () => {
    window.history.replaceState(null, '', '/commands/?kategori=xyz&tempat=abc')
    render(<CommandsExplorer initial={getSnapshot()} />)
    await waitFor(() => expect(getCommands).toHaveBeenCalled())
    await Promise.resolve()
    expect(document.querySelectorAll('[data-command]')).toHaveLength(5)
    const pressed = screen.getAllByRole('button', { pressed: true }).map((b) => b.textContent)
    expect(pressed).toEqual(['Semua kategori', 'Semua tempat'])
  })

  it('applies a valid kategori deep link after mount', async () => {
    window.history.replaceState(null, '', '/commands/?kategori=sticker')
    render(<CommandsExplorer initial={getSnapshot()} />)
    await waitFor(() => expect(document.querySelectorAll('[data-command]')).toHaveLength(1))
    expect(document.querySelector('[data-command=".sticker"]')).not.toBeNull()
  })

  it('applies a valid tempat deep link after mount', async () => {
    window.history.replaceState(null, '', '/commands/?tempat=group')
    const data = getSnapshot()
    const only = { ...data, commands: data.commands.map((c, i) => ({ ...c, scope: i === 0 ? (['group'] as ('group')[]) : (['private'] as ('private')[]) })) }
    render(<CommandsExplorer initial={only} />)
    await waitFor(() => expect(document.querySelectorAll('[data-command]')).toHaveLength(1))
    expect(screen.getByRole('button', { name: 'Grup', pressed: true })).toBeInTheDocument()
  })

  it('shows the baru badge only for new commands', () => {
    const data = getSnapshot()
    const d = { ...data, commands: data.commands.map((c, i) => ({ ...c, is_new: i === 0 })) }
    render(<CommandsExplorer initial={d} />)
    expect(screen.getAllByText('baru')).toHaveLength(1)
    const first = document.querySelector(`[data-command="${d.commands[0].name}"]`) as HTMLElement
    expect(within(first).getByText('baru')).toBeInTheDocument()
  })

  it('expands a row into its detail row with platforms, options and limits', async () => {
    const user = userEvent.setup()
    render(<CommandsExplorer initial={getSnapshot()} />)
    const item = document.querySelector('[data-command=".download"]') as HTMLElement
    const toggle = within(item).getByRole('button', { expanded: false })
    const detail = document.getElementById(toggle.getAttribute('aria-controls')!) as HTMLElement
    expect(detail).not.toBeVisible()
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(detail).toBeVisible()
    expect(within(detail).getAllByTestId('platform')).toHaveLength(22)
    expect(within(detail).getByText('--audio')).toBeInTheDocument()
    expect(within(detail).getByText('Maksimal ukuran file 20 MB')).toBeInTheDocument()
  })

  it('sorts by command name from the column header and flips on a second press', async () => {
    const user = userEvent.setup()
    render(<CommandsExplorer initial={getSnapshot()} />)
    const names = () => [...document.querySelectorAll<HTMLElement>('tr[data-command]')].map((tr) => tr.dataset.command)
    expect(names()).toEqual(['p', 'hi', '.menu', '.sticker', '.download'])
    const header = screen.getByRole('columnheader', { name: /Command/ })
    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    const asc = names()
    expect(asc).toEqual([...asc].sort((a, b) => a!.localeCompare(b!, 'id')))
    await user.click(within(header).getByRole('button'))
    expect(header).toHaveAttribute('aria-sort', 'descending')
    expect(names()).toEqual([...asc].reverse())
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
