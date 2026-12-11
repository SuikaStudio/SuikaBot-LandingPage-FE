import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { THEME_KEY, themeInitScript } from '@/lib/theme'

const root = document.documentElement

afterEach(() => {
  localStorage.clear()
  delete root.dataset.theme
})

describe('theme', () => {
  it('starts dark unless light was saved', () => {
    new Function(themeInitScript)()
    expect(root.dataset.theme).toBe('dark')
    localStorage.setItem(THEME_KEY, 'light')
    new Function(themeInitScript)()
    expect(root.dataset.theme).toBe('light')
  })

  it('switches to light, saves the choice, and offers dark back', async () => {
    root.dataset.theme = 'dark'
    const { container } = render(<ThemeToggle />)
    expect(container.querySelector('[data-icon="moon"]')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Ganti ke mode terang' }))
    expect(root.dataset.theme).toBe('light')
    expect(localStorage.getItem(THEME_KEY)).toBe('light')
    // The hook listens through a MutationObserver, which reports on a microtask.
    await act(async () => {})
    expect(screen.getByRole('button', { name: 'Ganti ke mode gelap' })).toBeInTheDocument()
    expect(container.querySelector('[data-icon="sun"]')).not.toBeNull()
  })
})
