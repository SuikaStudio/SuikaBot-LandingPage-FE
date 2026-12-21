import { describe, expect, it } from 'vitest'
import { resolveSiteData } from '../../scripts/fetch-site-data'

const validPayload = {
  published_at: '2027-01-01T00:00:00Z',
  testimonials: [
    { id: 't1', name: 'Contoh Pengguna', message: 'Mantap', created_at: '2027-01-01T00:00:00Z' },
  ],
  traktir: { updated_at: '2027-01-01T00:00:00Z', items: [] },
}

describe('resolveSiteData', () => {
  it('keeps the committed snapshot without a URL', () => {
    expect(resolveSiteData(null, null)).toEqual({ action: 'keep' })
  })

  it('writes valid data', () => {
    const r = resolveSiteData('https://x', { ok: true, body: JSON.stringify(validPayload) })
    expect(r.action).toBe('write')
  })

  it('fails on network error, HTML body, broken JSON, or wrong shape', () => {
    for (const f of [
      { ok: false as const, reason: 'timeout' },
      { ok: true as const, body: '<!DOCTYPE html><html>Sign in</html>' },
      { ok: true as const, body: '{"published_at":' },
      { ok: true as const, body: '{"testimonials":"no"}' },
    ]) {
      const r = resolveSiteData('https://x', f)
      expect(r.action).toBe('fail')
      if (r.action === 'fail') expect(r.message).toMatch(/^\[fetch-site-data\]/)
    }
  })

  it('explains an HTML body', () => {
    const r = resolveSiteData('https://x', { ok: true, body: '<html></html>' })
    expect(r.action === 'fail' && r.message).toMatch(/bukan JSON, cek deploy Web App dan aksesnya \(Anyone\)/)
  })

  it('accepts an unpublished (empty) payload', () => {
    const body = '{"published_at":null,"testimonials":[],"traktir":{"updated_at":null,"items":[]}}'
    expect(resolveSiteData('https://x', { ok: true, body }).action).toBe('write')
  })
})
