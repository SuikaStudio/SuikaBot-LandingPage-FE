import { describe, expect, it } from 'vitest'
import { ApiError } from '@/lib/api/http'
import { parseBots, parseCommands, parseIdentities, parseSiteData, parseTestimonials, parseTraktir } from '@/lib/api/parse'

const bot = (id: string, extra = {}) => ({ name: 'B' + id, status: true, reason: null, bot_id: id, created_at: 'x', ...extra })
const shapeErr = (fn: () => unknown) => {
  try { fn() } catch (e) { expect(e).toBeInstanceOf(ApiError); expect((e as ApiError).kind).toBe('shape'); return }
  throw new Error('did not throw')
}

describe('parseBots', () => {
  it('matches active by bot_id', () => {
    const r = parseBots({ data: { suikaBotList: [bot('1'), bot('2')], suikaActive: { version: '1.2.3', bot_id: '2' } } })
    expect(r.active?.bot_id).toBe('2')
    expect(r.version).toBe('1.2.3')
    expect(r.list).toHaveLength(2)
  })
  it('matches a device-suffixed active id to a plain list id', () => {
    const r = parseBots({ data: { suikaBotList: [bot('1'), bot('628123456789')], suikaActive: { version: '1.0.0', bot_id: '628123456789:12@s.whatsapp.net' } } })
    expect(r.active?.bot_id).toBe('628123456789')
  })
  it('does not match when the active id has no digits', () => {
    const r = parseBots({ data: { suikaBotList: [bot('abc')], suikaActive: { version: '1.0.0', bot_id: 'abc' } } })
    expect(r.active).toBeNull()
  })
  it('active null when suikaActive has no bot_id, version kept', () => {
    const r = parseBots({ data: { suikaBotList: [bot('1')], suikaActive: { version: '1.0.0' } } })
    expect(r.active).toBeNull()
    expect(r.version).toBe('1.0.0')
  })
  it('empty list is valid', () => {
    expect(parseBots({ data: { suikaBotList: [] } }).list).toEqual([])
  })
  it('throws shape on missing list, data null, or non-object', () => {
    shapeErr(() => parseBots({ data: {} }))
    shapeErr(() => parseBots({ data: null }))
    shapeErr(() => parseBots(null))
    shapeErr(() => parseBots('oops'))
    shapeErr(() => parseBots({ data: { suikaBotList: 'x' } }))
  })
})

describe('parseIdentities', () => {
  it('maps detail', () => {
    expect(parseIdentities({ total: 10, detail: [{ total: 7 }, { total: 3 }] })).toEqual({ total: 10, personal: 7, group: 3 })
  })
  it('throws shape on empty/missing detail or bad values', () => {
    shapeErr(() => parseIdentities({ total: 10, detail: [] }))
    shapeErr(() => parseIdentities({ total: 10 }))
    shapeErr(() => parseIdentities({ detail: [{ total: 1 }, { total: 2 }] }))
    shapeErr(() => parseIdentities({ total: 1, detail: [{ total: 'a' }, { total: 2 }] }))
    shapeErr(() => parseIdentities(null))
  })
})

describe('parseCommands', () => {
  it('fills defaults and drops invalid commands', () => {
    const r = parseCommands({ data: { commands: [{ name: '.x', category: 'c' }, { name: '.y' }, { category: 'c' }, null] } })
    expect(r.commands).toHaveLength(1)
    expect(r.commands[0]).toEqual({
      name: '.x', aliases: [], category: 'c', title: null, description: null, modes: [], options: [],
      examples: [], limits: [], platforms: [], scope: ['private', 'group'], is_new: false, is_featured: false,
    })
    expect(r.categories).toEqual([])
    expect(r.updated_at).toBeNull()
  })
  it('throws shape when commands missing', () => {
    shapeErr(() => parseCommands({ data: {} }))
    shapeErr(() => parseCommands({ data: null }))
  })
})

describe('parseTraktir', () => {
  it('sorts by rank', () => {
    const r = parseTraktir({ data: { updated_at: 'u', items: [
      { rank: 2, name: 'b', total_amount: 1, count: 1 }, { rank: 1, name: 'a', total_amount: 2, count: 1 } ] } })
    expect(r.items.map((i) => i.name)).toEqual(['a', 'b'])
  })
  it('keeps https avatar links and drops anything else', () => {
    const r = parseTraktir({ data: { updated_at: null, items: [
      { rank: 1, name: 'a', total_amount: 2, avatar_url: 'https://pps.whatsapp.net/v/a.jpg' },
      { rank: 2, name: 'b', total_amount: 1, avatar_url: 'javascript:alert(1)' },
      { rank: 3, name: 'c', total_amount: 1 } ] } })
    expect(r.items.map((i) => i.avatar_url)).toEqual(['https://pps.whatsapp.net/v/a.jpg', null, null])
  })
  it('throws shape when items missing', () => {
    shapeErr(() => parseTraktir({ data: null }))
    shapeErr(() => parseTraktir({ data: {} }))
  })
})

describe('parseTestimonials', () => {
  it('drops incomplete entries', () => {
    const r = parseTestimonials({ data: [{ id: '1', name: 'a', message: 'm' }, { id: '2', name: 'a' }] })
    expect(r).toHaveLength(1)
    expect(r[0].label).toBeNull()
  })
  it('throws shape when data is not an array', () => {
    shapeErr(() => parseTestimonials({ data: null }))
  })
})

describe('parseSiteData', () => {
  const payload = {
    published_at: '2026-12-22T10:00:00Z',
    testimonials: [{ id: 't1', name: 'Contoh Pengguna', label: 'Chat pribadi', message: 'Mantap', created_at: '2026-12-01T00:00:00Z' }],
    traktir: { updated_at: '2026-12-22T10:00:00Z', items: [{ rank: 1, name: 'Contoh Pengguna', total_amount: 100000, count: 1 }] },
  }

  it('accepts a direct payload', () => {
    const d = parseSiteData(payload)
    expect(d.published_at).toBe('2026-12-22T10:00:00Z')
    expect(d.testimonials[0].id).toBe('t1')
    expect(d.traktir.items[0].total_amount).toBe(100000)
  })
  it('accepts a payload wrapped in data', () => {
    expect(parseSiteData({ data: payload }).testimonials).toHaveLength(1)
  })
  it('throws on bad shapes', () => {
    shapeErr(() => parseSiteData('x'))
    shapeErr(() => parseSiteData({}))
    shapeErr(() => parseSiteData({ testimonials: 'no', traktir: {} }))
  })
})
