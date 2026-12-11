import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getSnapshot } from '@/lib/commands-snapshot'

vi.hoisted(() => {
  process.env.__NEXT_TRAILING_SLASH = 'true'
})
vi.mock('@/lib/api/client', () => ({ getBots: vi.fn() }))

import { FeaturedCommands } from '@/components/home/FeaturedCommands'

describe('FeaturedCommands', () => {
  it('shows title and description of the featured commands', () => {
    const data = getSnapshot()
    render(<FeaturedCommands data={data} />)
    const sticker = data.commands.find((c) => c.name === '.sticker')!
    const dl = data.commands.find((c) => c.name === '.download')!
    expect(screen.getByText('.sticker')).toBeInTheDocument()
    expect(screen.getByText(sticker.title!)).toBeInTheDocument()
    expect(screen.getByText(sticker.description!)).toBeInTheDocument()
    expect(screen.getByText('.download')).toBeInTheDocument()
    expect(screen.getByText(dl.title!)).toBeInTheDocument()
    expect(screen.queryByText('.menu')).toBeNull()
  })

  it('links to the full command list', () => {
    render(<FeaturedCommands data={getSnapshot()} />)
    expect(screen.getByRole('link', { name: 'Lihat semua command' })).toHaveAttribute('href', '/commands/')
  })

  it('renders only the link when there are no commands', () => {
    render(<FeaturedCommands data={{ updated_at: null, categories: [], commands: [] }} />)
    const section = screen.getByRole('region', { name: 'Yang bisa kamu minta dari SuikaBot' })
    expect(within(section).getByRole('link', { name: 'Lihat semua command' })).toBeInTheDocument()
  })
})
