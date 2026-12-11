import { describe, expect, it } from 'vitest'
import { formatNumber, formatRupiah } from '@/lib/format'

describe('format', () => {
  it('formatRupiah', () => {
    expect(formatRupiah(150000)).toBe('Rp150.000')
  })
  it('formatNumber', () => {
    expect(formatNumber(12345)).toBe('12.345')
  })
})
