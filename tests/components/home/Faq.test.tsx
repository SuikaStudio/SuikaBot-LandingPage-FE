import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Faq } from '@/components/home/Faq'
import { faqItems, faqJsonLd } from '@/components/home/faq-data'
import { links } from '@/lib/links'

describe('Faq', () => {
  it('renders 10 details items that open from their summary', () => {
    const { container } = render(<Faq />)
    const items = container.querySelectorAll('details')
    expect(items).toHaveLength(10)
    const first = items[0]
    expect(first.open).toBe(false)
    fireEvent.click(first.querySelector('summary')!)
    expect(first.open).toBe(true)
  })

  it('links the Privacy Policy phrase to the Suika Studio privacy URL', () => {
    render(<Faq />)
    const a = screen.getByRole('link', { name: 'Privacy Policy Suika Studio' })
    expect(a).toHaveAttribute('href', links.privacy)
  })

  it('has no placeholder notes or em dashes', () => {
    const all = faqItems.map((i) => i.q + i.a).join(' ')
    expect(all).not.toMatch(/perlu dicek/i)
    expect(all).not.toContain('\u2014')
    expect(faqItems[5].a).toBe('Traktir lewat perintah traktir di SuikaBot. Nama penyumbang teratas tampil di leaderboard.')
    expect(faqItems[8].a).toContain('Kamu bisa menghapus data itu sendiri lewat SuikaBot.')
  })

  it('builds FAQPage JSON-LD with 10 questions', () => {
    const ld = faqJsonLd(faqItems) as {
      '@type': string
      mainEntity: { '@type': string; name: string; acceptedAnswer: { '@type': string; text: string } }[]
    }
    expect(ld['@type']).toBe('FAQPage')
    expect(ld.mainEntity).toHaveLength(10)
    expect(ld.mainEntity.every((q) => q['@type'] === 'Question' && q.acceptedAnswer['@type'] === 'Answer')).toBe(true)
  })
})
