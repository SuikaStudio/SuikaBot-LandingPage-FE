import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ScrollHint } from '@/components/ui/ScrollHint'

describe('ScrollHint', () => {
  it('shows the hint until the last step, keeping its space there', () => {
    const { rerender } = render(<ScrollHint step={0} last={false}>Scroll untuk fitur berikutnya</ScrollHint>)
    const hint = screen.getByTestId('scroll-hint')
    expect(hint).toHaveTextContent('Scroll untuk fitur berikutnya')
    expect(hint).toHaveClass('opacity-100')
    rerender(<ScrollHint step={4} last>Scroll untuk fitur berikutnya</ScrollHint>)
    expect(screen.getByTestId('scroll-hint')).toHaveClass('opacity-0')
  })
})
