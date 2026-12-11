import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Footer } from '@/components/layout/Footer'
import { links } from '@/lib/links'

describe('Footer', () => {
  it('groups links like the Suika Studio site', () => {
    render(<Footer />)
    const nav = screen.getByRole('navigation', { name: 'Footer' })
    for (const title of ['SuikaBot', 'Suika Studio', 'Komunitas']) {
      expect(within(nav).getByRole('heading', { name: title })).toBeInTheDocument()
    }
    expect(within(nav).getByRole('link', { name: 'Commands' })).toHaveAttribute('href', expect.stringMatching(/^\/commands\/?$/))
    expect(within(nav).getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', links.studioGithub)
    expect(within(nav).getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', links.privacy)
  })
  it('has a back-to-top link and the copyright line', () => {
    render(<Footer />)
    expect(screen.getByRole('link', { name: 'Kembali ke atas' })).toHaveAttribute('href', '#')
    expect(screen.getByText(new RegExp(`© ${new Date().getFullYear()} Suika Studio`))).toBeInTheDocument()
  })
})
