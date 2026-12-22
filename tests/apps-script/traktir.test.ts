import { describe, expect, it } from 'vitest'
import { loadLogic } from './load-logic'

const L = loadLogic()
const plain = <T,>(x: T): T => JSON.parse(JSON.stringify(x))
const NOW = '2026-12-22T10:00:00.000Z'
const HEAD = ['ID', 'Nama', 'Phone', 'Amount', 'Status', 'createdAt', 'updatedAt', '', 'NamaTampil', 'Sembunyikan']
const row = (nama: string, phone: string, amount: unknown, created: string, extra: Partial<{ status: string; tampil: string; hide: unknown }> = {}) =>
  [`x-${phone}`, nama, phone, amount, extra.status ?? 'Settlement', created, created, '', extra.tampil ?? '', extra.hide ?? false]

describe('buildTraktir', () => {
  it('groups by phone, sums Settlement only, ranks top 10', () => {
    const v = [HEAD,
      row('sukoi', '+628118104032', 20000, '2024-04-07 23:31:41'),
      row('sukoi', '628118104032', 20000, '2024-05-02 07:25:20'),
      row('sukoi', '08118104032', '8000', '2024-05-23 09:08:19'),
      row('arlecchino', '+6281219449492', 100000, '2024-04-06 22:12:43'),
      row('xhae', '+6285691947512', 5000, '2024-04-07 06:14:28', { status: 'Pending' })]
    expect(plain(L.buildTraktir(v, NOW))).toEqual({
      updated_at: NOW,
      items: [
        { rank: 1, name: 'arlecchino', total_amount: 100000, count: 1 },
        { rank: 2, name: 'sukoi', total_amount: 48000, count: 3 },
      ],
    })
  })

  it('name precedence: latest NamaTampil, then latest non-Anonim Nama, then Anonim', () => {
    const v = [HEAD,
      row('xhae', '081100000001', 1000, '2024-01-01 10:00:00'),
      row(' anonim ', '081100000001', 1000, '2024-02-01 10:00:00'),
      row('nigga', '081100000002', 1000, '2024-01-01 10:00:00', { tampil: 'Donatur' }),
      row('Anonim', '081100000003', 90000, '2024-01-01 10:00:00')]
    const names = plain(L.buildTraktir(v, NOW)).items.map(i => i.name)
    expect(names).toEqual(['Anonim', 'xhae', 'Donatur'])
  })

  it('Sembunyikan rows are excluded; TRUE as string also counts', () => {
    const v = [HEAD,
      row('a', '081100000001', 1000, '2024-01-01 10:00:00', { hide: true }),
      row('b', '081100000002', 1000, '2024-01-01 10:00:00', { hide: 'TRUE' }),
      row('c', '081100000003', 1000, '2024-01-01 10:00:00', { hide: false })]
    expect(plain(L.buildTraktir(v, NOW)).items.map(i => i.name)).toEqual(['c'])
  })

  it('invalid or empty Amount rows are skipped', () => {
    const v = [HEAD,
      row('a', '081100000001', '', '2024-01-01 10:00:00'),
      row('b', '081100000002', 'abc', '2024-01-01 10:00:00'),
      row('c', '081100000003', null, '2024-01-01 10:00:00'),
      row('d', '081100000004', '5000', '2024-01-01 10:00:00')]
    expect(plain(L.buildTraktir(v, NOW)).items).toEqual([{ rank: 1, name: 'd', total_amount: 5000, count: 1 }])
  })

  it('tie on total: earlier last transaction ranks higher', () => {
    const v = [HEAD,
      row('late', '081100000001', 5000, '2024-04-07 10:00:00'),
      row('early', '081100000002', 5000, '2024-03-22 10:00:00')]
    expect(plain(L.buildTraktir(v, NOW)).items.map(i => i.name)).toEqual(['early', 'late'])
  })

  it('respects the limit', () => {
    const v = [HEAD,
      row('a', '081100000001', 3000, '2024-01-01 10:00:00'),
      row('b', '081100000002', 2000, '2024-01-01 10:00:00'),
      row('c', '081100000003', 1000, '2024-01-01 10:00:00')]
    expect(plain(L.buildTraktir(v, NOW, 2)).items.map(i => i.name)).toEqual(['a', 'b'])
  })

  it('missing NamaTampil/Sembunyikan columns and missing tab do not throw', () => {
    const head = ['ID', 'Nama', 'Phone', 'Amount', 'Status', 'createdAt']
    const v = [head, ['x', 'sukoi', '081100000001', 7000, 'Settlement', '2024-01-01 10:00:00']]
    expect(plain(L.buildTraktir(v, NOW)).items).toEqual([{ rank: 1, name: 'sukoi', total_amount: 7000, count: 1 }])
    expect(plain(L.buildTraktir([], NOW))).toEqual({ updated_at: NOW, items: [] })
  })
})

describe('normalizePhone', () => {
  it('keeps digits and turns a leading 0 into 62', () => {
    expect(L.normalizePhone('+62 811-8104032')).toBe('628118104032')
    expect(L.normalizePhone('08118104032')).toBe('628118104032')
    expect(L.normalizePhone(null)).toBe('')
  })
})

describe('buildPayload and findPersonalData', () => {
  it('payload never contains phone numbers or IDs', () => {
    const p = L.buildPayload([], [], [HEAD, row('sukoi', '+628118104032', 20000, '2024-04-07 23:31:41')], NOW)
    expect(JSON.stringify(p)).not.toMatch(/8118104032|x-/)
    expect(plain(L.findPersonalData(p))).toEqual([])
    expect(p.published_at).toBe(NOW)
  })

  it('findPersonalData flags phone-like text in messages and names', () => {
    const p = {
      published_at: '',
      testimonials: [{ id: '1', name: 'A', label: null, message: 'chat aku 0812 3456 7890', created_at: '' }],
      traktir: { updated_at: '', items: [{ rank: 1, name: '6281234567890', total_amount: 1, count: 1 }] },
    }
    const found = plain(L.findPersonalData(p))
    expect(found).toHaveLength(2)
    expect(found).toContain('chat aku 0812 3456 7890')
  })

  it('flags a testimonial id that looks like a phone number', () => {
    const p = {
      published_at: '',
      testimonials: [{ id: '0812 3456 7890', name: 'A', label: null, message: 'halo', created_at: '' }],
      traktir: { updated_at: '', items: [] },
    }
    expect(plain(L.findPersonalData(p))).toEqual(['0812 3456 7890'])
  })

  it('flags WhatsApp ids', () => {
    const p = {
      published_at: '',
      testimonials: [{ id: '1', name: 'A', label: null, message: 'dari 1203@g.us', created_at: '' }],
      traktir: { updated_at: '', items: [] },
    }
    expect(plain(L.findPersonalData(p))).toHaveLength(1)
  })
  it('flags every common phone format, but not plain numbers', () => {
    const variants = ['+62-812-3456-7890', '0812.3456.7890', '+62.812.3456.7890', '+62 (812) 3456 7890',
      '+62  812 3456 7890', '0812_3456_7890', '62/812/3456/7890', '8123456789']
    const mk = (message: string) => ({
      published_at: '',
      testimonials: [{ id: '1', name: 'A', label: null, message, created_at: '' }],
      traktir: { updated_at: '', items: [] },
    })
    for (const v of variants) expect(plain(L.findPersonalData(mk(v))), v).toEqual([v])
    expect(plain(L.findPersonalData(mk('harga 5000 rupiah, 2024')))).toEqual([])
  })

  it('groups the same donor across numeric, 0 and +62 phone forms', () => {
    const v = [HEAD,
      row('sukoi', '', 1000, '2024-01-01 10:00:00'),
      row('sukoi', '08118104032', 2000, '2024-01-02 10:00:00'),
      row('sukoi', '+628118104032', 4000, '2024-01-03 10:00:00')]
    v[1][2] = 8118104032
    expect(plain(L.buildTraktir(v, NOW)).items).toEqual([{ rank: 1, name: 'sukoi', total_amount: 7000, count: 3 }])
  })
})

describe('escapeHtml', () => {
  it('escapes special characters', () => {
    expect(L.escapeHtml(`<b a="x">&'`)).toBe('&lt;b a=&quot;x&quot;&gt;&amp;&#39;')
  })
})
