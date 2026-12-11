import { describe, expect, it } from 'vitest'
import type { Command, CommandsData } from '@/lib/api/types'
import { featuredCommands } from '@/lib/commands'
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
