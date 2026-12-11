import { describe, expect, it } from 'vitest'
import type { Command, CommandsData } from '@/lib/api/types'
import { featuredCommands, readFilters, searchCommands, writeFilters } from '@/lib/commands'
import { getSnapshot } from '@/lib/commands-snapshot'

const cmd = (name: string, category: string, featured = false): Command => ({
  name, aliases: [], category, title: null, description: null, modes: [], options: [],
  examples: [], limits: [], platforms: [], scope: ['private', 'group'], is_new: false, is_featured: featured,
})
const data = (commands: Command[]): CommandsData => ({ updated_at: null, categories: [], commands })

describe('featuredCommands', () => {
  it('returns the flagged commands from the committed snapshot', () => {
    expect(featuredCommands(getSnapshot()).map((c) => c.name)).toEqual(['.sticker', '.download'])
  })

  it('falls back to the first command of each category when none is flagged', () => {
    const out = featuredCommands(data([cmd('a', 'x'), cmd('b', 'x'), cmd('c', 'y'), cmd('d', 'z')]))
    expect(out.map((c) => c.name)).toEqual(['a', 'c', 'd'])
  })

  it('never returns more than max', () => {
    const flagged = Array.from({ length: 12 }, (_, i) => cmd(`f${i}`, 'x', true))
    expect(featuredCommands(data(flagged))).toHaveLength(8)
    expect(featuredCommands(data(flagged), 3)).toHaveLength(3)
    const cats = Array.from({ length: 12 }, (_, i) => cmd(`c${i}`, `cat${i}`))
    expect(featuredCommands(data(cats), 5)).toHaveLength(5)
  })

  it('returns an empty list for no commands', () => {
    expect(featuredCommands(data([]))).toEqual([])
  })
})

const none = { q: '', kategori: null, tempat: null } as const

describe('searchCommands', () => {
  const snap = getSnapshot()
  const names = (f: Parameters<typeof searchCommands>[1]) => searchCommands(snap, f).map((c) => c.name)

  it('returns everything for empty filters', () => {
    expect(names(none)).toHaveLength(snap.commands.length)
  })
  it('matches platforms', () => {
    expect(names({ ...none, q: 'tiktok' })).toEqual(['.download'])
  })
  it('matches aliases', () => {
    expect(names({ ...none, q: '.s' })).toContain('.sticker')
  })
  it('ignores case and surrounding spaces', () => {
    expect(names({ ...none, q: '  TikTok ' })).toEqual(['.download'])
  })
  it('filters by category', () => {
    expect(names({ ...none, kategori: 'sticker' })).toEqual(['.sticker'])
  })
  it('filters by scope', () => {
    const d: CommandsData = { updated_at: null, categories: [], commands: [{ ...cmd('g', 'x'), scope: ['group'] }, { ...cmd('p', 'x'), scope: ['private'] }] }
    expect(searchCommands(d, { ...none, tempat: 'group' }).map((c) => c.name)).toEqual(['g'])
  })
  it('returns nothing for an unmatched query', () => {
    expect(names({ ...none, q: 'zzzzqq' })).toEqual([])
  })
})

describe('readFilters / writeFilters', () => {
  const cats = getSnapshot().categories
  it('ignores unknown kategori and tempat', () => {
    expect(readFilters(new URLSearchParams('?kategori=xyz&tempat=abc'), cats)).toEqual(none)
  })
  it('reads valid values', () => {
    expect(readFilters(new URLSearchParams('q=a%20b&kategori=sticker&tempat=group'), cats)).toEqual({ q: 'a b', kategori: 'sticker', tempat: 'group' })
  })
  it('treats a malformed q as text', () => {
    expect(readFilters(new URLSearchParams('q=%E0%A4%A'), cats).q).toBeTypeOf('string')
  })
  it('writes only non-empty values', () => {
    expect(writeFilters({ q: 'tiktok', kategori: null, tempat: null })).toBe('?q=tiktok')
    expect(writeFilters(none)).toBe('')
    expect(writeFilters({ q: '  ', kategori: 'sticker', tempat: 'group' })).toBe('?kategori=sticker&tempat=group')
  })
})
