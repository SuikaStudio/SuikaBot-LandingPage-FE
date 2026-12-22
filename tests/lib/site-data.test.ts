import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getSiteData } from '@/lib/site-data'

afterEach(() => vi.unstubAllEnvs())

describe('getSiteData', () => {
  it('returns empty data in production with an empty snapshot', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
    vi.stubEnv('NODE_ENV', 'production')
    const d = getSiteData()
    expect(d.testimonials).toEqual([])
    expect(d.traktir.items).toEqual([])
  })

  it('fills mocks in development with an empty snapshot', () => {
    vi.stubEnv('NODE_ENV', 'development')
    expect(getSiteData().testimonials[0].id).toBe('mock_1')
  })

  it('keeps the committed snapshot empty', () => {
    const raw = readFileSync(path.join(process.cwd(), 'src/data/site-data.snapshot.json'), 'utf8')
    expect(
      JSON.parse(raw).published_at,
      'site-data.snapshot.json berisi data hasil build. Kembalikan dengan: git checkout src/data/site-data.snapshot.json',
    ).toBeNull()
  })
})
