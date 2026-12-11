import { describe, expect, it } from 'vitest'
import { resolveSnapshot } from '../../scripts/fetch-commands'
import { getSnapshot } from '@/lib/commands-snapshot'

const current = getSnapshot()

describe('resolveSnapshot', () => {
  it('uses committed data with a warning when nothing was fetched', () => {
    const r = resolveSnapshot(null, current)
    expect(r.source).toBe('committed')
    expect(r.data).toBe(current)
    expect(r.warning).toMatch(/snapshot yang di-commit/)
  })

  it('does not overwrite with an empty result', () => {
    const r = resolveSnapshot({ data: { commands: [], categories: [] } }, current)
    expect(r.source).toBe('committed')
    expect(r.data).toBe(current)
    expect(r.warning).not.toBeNull()
  })

  it('falls back on invalid shapes', () => {
    for (const bad of ['x', 42, {}, { data: null }, { data: { commands: 'no' } }]) {
      const r = resolveSnapshot(bad, current)
      expect(r.source).toBe('committed')
      expect(r.data).toBe(current)
    }
  })

  it('uses a valid non-empty result', () => {
    const fetched = {
      data: {
        updated_at: '2027-01-01T00:00:00Z',
        categories: [{ id: 'bot', name: 'Bot' }],
        commands: [{ name: '.x', category: 'bot' }],
      },
    }
    const r = resolveSnapshot(fetched, current)
    expect(r.source).toBe('api')
    expect(r.warning).toBeNull()
    expect(r.data.commands.map((c) => c.name)).toEqual(['.x'])
  })
})
