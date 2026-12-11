import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { parseCommands } from '@/lib/api/parse'
import { getSnapshot } from '@/lib/commands-snapshot'

describe('commands snapshot', () => {
  it('passes parseCommands with 5 commands and 3 categories', () => {
    const raw = JSON.parse(readFileSync('src/data/commands.snapshot.json', 'utf8'))
    expect(() => parseCommands(raw)).not.toThrow()
    const data = getSnapshot()
    expect(data.commands).toHaveLength(5)
    expect(data.categories).toHaveLength(3)
  })

  it('gives .download 22 platforms', () => {
    const dl = getSnapshot().commands.find((c) => c.name === '.download')
    expect(dl?.platforms).toHaveLength(22)
  })

  it('contains no em dash', () => {
    const text = readFileSync('src/data/commands.snapshot.json', 'utf8')
    expect(text.includes('\u2014')).toBe(false)
  })
})
