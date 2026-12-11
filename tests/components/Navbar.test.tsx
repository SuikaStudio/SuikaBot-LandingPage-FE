import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

// next/link strips the trailing slash unless this build flag is set, as next.config.ts does.
vi.hoisted(() => {
  process.env.__NEXT_TRAILING_SLASH = 'true'
})

vi.mock('@/lib/api/client', () => ({ getBots: vi.fn(() => new Promise(() => {})) }))

import { Navbar } from '@/components/layout/Navbar'

describe('Navbar', () => {
  it('links to commands and status with trailing slashes', () => {
    render(<Navbar />)
    expect(screen.getAllByRole('link', { name: 'Commands' })[0]).toHaveAttribute('href', '/commands/')
    expect(screen.getAllByRole('link', { name: 'Status' })[0]).toHaveAttribute('href', '/status/')
  })
  it('links to the WhatsApp channel in a new tab instead of opening a chat', () => {
    render(<Navbar />)
    const channel = screen.getAllByRole('link', { name: /Channel WA/ })[0]
    expect(channel).toHaveAttribute('href', 'https://www.whatsapp.com/channel/0029VaNiu6g3bbV7077Sb429')
    expect(channel).toHaveAttribute('target', '_blank')
    expect(screen.queryByRole('button', { name: 'Chat SuikaBot' })).toBeNull()
  })
  it('toggles the mobile menu and closes it with Escape', async () => {
    const user = userEvent.setup()
    render(<Navbar />)
    const toggle = screen.getByRole('button', { name: /menu/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
  it('puts the theme toggle in the navbar and inside the mobile menu', async () => {
    const user = userEvent.setup()
    document.documentElement.dataset.theme = 'dark'
    render(<Navbar />)
    expect(screen.getAllByRole('button', { name: 'Ganti ke mode terang' })).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: /menu/i }))
    const menu = document.getElementById('mobile-menu')!
    expect(within(menu).getByRole('button', { name: 'Ganti ke mode terang' })).toBeInTheDocument()
    delete document.documentElement.dataset.theme
  })
  it('leaves GitHub to the footer, not the navbar or its menu', async () => {
    const user = userEvent.setup()
    render(<Navbar />)
    await user.click(screen.getByRole('button', { name: /menu/i }))
    expect(screen.queryByRole('link', { name: /github/i })).not.toBeInTheDocument()
  })
  it('never links to /brand or /sb', () => {
    const { container } = render(<Navbar />)
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href') ?? '')
    expect(hrefs.some((h) => /^\/(brand|sb)(\/|$)/.test(h))).toBe(false)
  })
})
