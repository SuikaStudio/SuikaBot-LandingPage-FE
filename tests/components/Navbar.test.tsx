import { render, screen } from '@testing-library/react'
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
  it('has a Chat SuikaBot button', () => {
    render(<Navbar />)
    expect(screen.getAllByRole('button', { name: 'Chat SuikaBot' }).length).toBeGreaterThan(0)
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
  it('never links to /brand or /sb', () => {
    const { container } = render(<Navbar />)
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href') ?? '')
    expect(hrefs.some((h) => /^\/(brand|sb)(\/|$)/.test(h))).toBe(false)
  })
})
