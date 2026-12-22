import { describe, expect, it } from 'vitest'
import { loadLogic } from './load-logic'

const L = loadLogic()
const plain = <T,>(x: T): T => JSON.parse(JSON.stringify(x))
const V1_HEAD = ['', 'Time', 'MsgSource', 'Name', 'Phone', 'Message', 'ExtraInfo', 'Tag', 'Status', 'DevNotes', 'NamaTampil']
const V2_HEAD = ['ID', 'Time', 'MsgSource', 'Name', 'Email', 'Phone', 'Message', 'ExtraInfo', 'Tag', 'Status', 'DevNotes', 'NamaTampil']

describe('rowsToObjects', () => {
  it('trims headers, skips blank headers and empty rows', () => {
    const out = plain(L.rowsToObjects([[' A ', '', 'B'], [1, 'x', 2], ['', '', null], [3, 'y', 4]]))
    expect(out).toEqual([{ A: 1, B: 2 }, { A: 3, B: 4 }])
    expect(L.rowsToObjects([])).toEqual([])
    expect(L.rowsToObjects(undefined)).toEqual([])
  })
})

describe('cellText', () => {
  it('handles null, dates and padding', () => {
    expect(L.cellText(null)).toBe('')
    expect(L.cellText(undefined)).toBe('')
    expect(L.cellText(new Date('2024-10-01T11:38:10Z'))).toBe('2024-10-01T11:38:10.000Z')
    expect(L.cellText('  hai ')).toBe('hai')
    expect(L.cellText(5000)).toBe('5000')
  })
})

describe('shortHash', () => {
  it('is 8 lowercase hex digits and stable', () => {
    expect(L.shortHash('a')).toMatch(/^[0-9a-f]{8}$/)
    expect(L.shortHash('a')).toBe('e40c292c')
    expect(L.shortHash('')).toBe('811c9dc5')
  })
})

it('shortenName', () => {
  expect(L.shortenName('Gabriel Nauly T.')).toBe('Gabriel N.')
  expect(L.shortenName('Fadil')).toBe('Fadil')
  expect(L.shortenName('  ')).toBe('Suikahabat')
  expect(L.shortenName('.')).toBe('Suikahabat')
  expect(L.shortenName('~~')).toBe('Suikahabat')
  expect(L.shortenName('~canvaaa')).toBe('~canvaaa')
})

it('toIso treats zoneless strings as WIB and accepts cross-realm Dates', () => {
  expect(L.toIso('2024-09-22 21:21:28')).toBe('2024-09-22T14:21:28.000Z')
  expect(L.toIso('2025-04-20T12:52:40.300Z')).toBe('2025-04-20T12:52:40.300Z')
  expect(L.toIso('2025-04-20T19:52:40+07:00')).toBe('2025-04-20T12:52:40.000Z')
  expect(L.toIso(new Date('2024-10-01T11:38:10Z'))).toBe('2024-10-01T11:38:10.000Z')
  expect(L.toIso('bukan tanggal')).toBeNull()
})

it('keeps only Tampil rows from v1 and v2, newest first, without personal data', () => {
  const v1 = [V1_HEAD,
    ['#', '2024-10-01 18:38:10', '120363@g.us', 'Gabriel Nauly T.', '+62812', 'bot keren', '', '-', ' tampil ', '', ''],
    ['#', '2024-10-02 10:00:00', '6281@c.us', 'Jay', '+62813', 'spam', '', '-', '', '', '']]
  const v2 = [V2_HEAD,
    ['qiaCOYa7', '2025-04-20T12:52:40.300Z', 'SUIKA_BOT', 'Subhan S', '', '+62814', 'mantap', '{"chatId":"1203@g.us","groupName":"suika tess"}', 'None', 'Tampil', '', 'Subhan']]
  const out = plain(L.buildTestimonials(v1, v2))
  expect(out).toEqual([
    { id: 'qiaCOYa7', name: 'Subhan', label: 'Grup suika tess', message: 'mantap', created_at: '2025-04-20T12:52:40.300Z' },
    { id: `v1_${L.shortHash('2024-10-01 18:38:10|120363@g.us|bot keren')}`, name: 'Gabriel N.', label: 'Pengguna grup', message: 'bot keren', created_at: '2024-10-01T11:38:10.000Z' },
  ])
  expect(JSON.stringify(out)).not.toMatch(/62812|@g\.us|@c\.us/)
})

it('labels: @c.us is Chat pribadi, unknown source is null', () => {
  const v1 = [V1_HEAD,
    ['#', '2024-10-01 10:00:00', '6281@c.us', 'A', '', 'satu', '', '', 'Tampil', '', ''],
    ['#', '2024-10-01 10:00:01', 'SUIKA_BOT', 'B', '', 'dua', '', '', 'Tampil', '', '']]
  const row = (id: string, extra: string) =>
    [id, '2025-01-01T00:00:00Z', 'SUIKA_BOT', 'C', '', '', `msg ${id}`, extra, '', 'Tampil', '', '']
  const v2 = [V2_HEAD, row('e1', '{}'), row('e2', '{"chatId":"6281@c.us"}'), row('e3', 'bukan json')]
  const byMsg = Object.fromEntries(plain(L.buildTestimonials(v1, v2)).map((t) => [t.message, t.label]))
  expect(byMsg).toEqual({
    satu: 'Chat pribadi',
    dua: null,
    'msg e1': null,
    'msg e2': 'Chat pribadi',
    'msg e3': null,
  })
})

it('group name: NamaGrup column wins, then ExtraInfo groupName, placeholders ignored', () => {
  const head = [...V1_HEAD, 'NamaGrup']
  const v1Row = (msg: string, extra: string, grup: string) =>
    ['#', '2024-10-01 10:00:00', '120363@g.us', 'A', '', msg, extra, '', 'Tampil', '', '', grup]
  const v1 = [head,
    v1Row('kolom', '', '#1 Boboiboy fan\'s'),
    v1Row('extra', '{"groupName":"Suika Tess"}', ''),
    v1Row('menang', '{"groupName":"Lama"}', 'Baru'),
    v1Row('strip', '', '-'),
    v1Row('none', '', 'None'),
    v1Row('awalan', '', 'Grup terlucu'),
    v1Row('english', '', 'group seru')]
  const v2Row = (id: string, extra: string) =>
    [id, '2025-01-01T00:00:00Z', 'SUIKA_BOT', 'C', '', '', `msg ${id}`, extra, '', 'Tampil', '', '']
  const v2 = [V2_HEAD, v2Row('g1', '{"chatId":"1@g.us","groupName":"  "}'), v2Row('g2', '{"chatId":"1@g.us","groupName":"None"}')]
  const byMsg = Object.fromEntries(plain(L.buildTestimonials(v1, v2)).map((t) => [t.message, t.label]))
  expect(byMsg).toEqual({
    kolom: 'Grup #1 Boboiboy fan\'s',
    extra: 'Grup Suika Tess',
    menang: 'Grup Baru',
    strip: 'Pengguna grup',
    none: 'Pengguna grup',
    awalan: 'Grup terlucu',
    english: 'group seru',
    'msg g1': 'Pengguna grup',
    'msg g2': 'Pengguna grup',
  })
})

it('isReadableGroupName keeps plain names with emoji, rejects decorative symbols', () => {
  for (const ok of ['General (No kajew)', 'jamet limitid😜 [new]', 'RAIDER🔥', "adek' imoettt😸", '2024 (3)', 'Grup terlucu', 'Café & Co.', '👨‍👩‍👧 keluarga']) {
    expect(L.isReadableGroupName(ok), ok).toBe(true)
  }
  for (const bad of ["ꕤ ⸝ chat'ɯıɹɓ", '★彡 Elementol', '࿐ ozu', '~~', '🔥🔥', '']) {
    expect(L.isReadableGroupName(bad), bad).toBe(false)
  }
})

it('decorative group names fall back to the default label; styled letters are normalized', () => {
  const head = [...V1_HEAD, 'NamaGrup']
  const row = (msg: string, source: string, grup: string) =>
    ['#', '2024-10-01 10:00:00', source, 'A', '', msg, '', '', 'Tampil', '', '', grup]
  const v1 = [head,
    row('aneh', '120363@g.us', "ꕤ ⸝ chat'ɯıɹɓ"),
    row('tebal', '120363@g.us', "#1 \u{1D401}oboiboy fan's"),
    row('pribadi', '6281@c.us', '★彡')]
  const byMsg = Object.fromEntries(plain(L.buildTestimonials(v1, [])).map((t) => [t.message, t.label]))
  expect(byMsg).toEqual({ aneh: 'Pengguna grup', tebal: "Grup #1 Boboiboy fan's", pribadi: 'Chat pribadi' })
})

it('findPersonalData also scans the label', () => {
  const payload = L.buildPayload([], [], [], '2026-01-01T00:00:00.000Z')
  payload.testimonials = [{ id: 'a', name: 'A', label: 'Grup 0812 3456 7890', message: 'halo', created_at: '' }]
  expect(plain(L.findPersonalData(payload))).toEqual(['Grup 0812 3456 7890'])
})

it('missing NamaTampil or Status column does not throw', () => {
  const noNama = ['', 'Time', 'MsgSource', 'Name', 'Message', 'Status']
  const noStatus = ['', 'Time', 'MsgSource', 'Name', 'Message']
  const v1a = [noNama, ['#', '2024-10-01 10:00:00', 'x@g.us', 'Gabriel Nauly T.', 'halo', 'Tampil']]
  expect(plain(L.buildTestimonials(v1a, [])).map((t) => t.name)).toEqual(['Gabriel N.'])
  const v1b = [noStatus, ['#', '2024-10-01 10:00:00', 'x@g.us', 'Gabriel', 'halo']]
  expect(plain(L.buildTestimonials(v1b, []))).toEqual([])
})

it('skips rows with empty message and caps at limit', () => {
  const rows = Array.from({ length: 35 }, (_, i) =>
    ['#', `2024-10-01 10:${String(i).padStart(2, '0')}:00`, `g${i}@g.us`, `User ${i}`, '', `pesan ${i}`, '', '', 'Tampil', '', ''])
  const v1 = [V1_HEAD, ...rows, ['#', '2024-11-01 10:00:00', 'z@g.us', 'Kosong', '', '  ', '', '', 'Tampil', '', '']]
  const out = plain(L.buildTestimonials(v1, []))
  expect(out).toHaveLength(30)
  expect(out[0].message).toBe('pesan 34')
  expect(out.some((t) => t.name === 'Kosong')).toBe(false)
  expect(L.buildTestimonials(v1, [], 2)).toHaveLength(2)
})

it('rows without a valid time stay, sorted last with empty created_at', () => {
  const v1 = [V1_HEAD,
    ['#', 'rusak', 'a@g.us', 'A', '', 'tanpa waktu', '', '', 'Tampil', '', ''],
    ['#', '2024-10-01 10:00:00', 'b@g.us', 'B', '', 'ada waktu', '', '', 'Tampil', '', '']]
  const out = plain(L.buildTestimonials(v1, []))
  expect(out.map((t) => t.message)).toEqual(['ada waktu', 'tanpa waktu'])
  expect(out[1].created_at).toBe('')
})

it('missing tab (empty values) gives []', () => { expect(plain(L.buildTestimonials([], []))).toEqual([]) })

it('v2 row with blank ID gets a stable fallback id', () => {
  const v2 = [V2_HEAD, ['', '2025-04-20T12:52:40.300Z', 'SUIKA_BOT', 'A', '', '', 'tanpa id', '', '', 'Tampil', '', '']]
  const out = plain(L.buildTestimonials([], v2))
  expect(out[0].id).toBe(`v2_${L.shortHash('2025-04-20T12:52:40.300Z|tanpa id')}`)
  expect(plain(L.buildTestimonials([], v2))[0].id).toBe(out[0].id)
})

it('two v1 rows with the same time and source but different messages get different ids', () => {
  const v1 = [V1_HEAD,
    ['#', '2024-10-01 10:00:00', 'x@g.us', 'A', '', 'satu', '', '', 'Tampil', '', ''],
    ['#', '2024-10-01 10:00:00', 'x@g.us', 'B', '', 'dua', '', '', 'Tampil', '', '']]
  const ids = plain(L.buildTestimonials(v1, [])).map((t) => t.id)
  expect(new Set(ids).size).toBe(2)
})
