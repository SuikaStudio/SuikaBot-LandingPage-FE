import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getBots, getCommands, getTestimonials, getTraktir } from '@/lib/api/client'
import { ApiError, fetchJson } from '@/lib/api/http'

const res = (status: number, body: unknown = {}) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.test')
  vi.stubEnv('NODE_ENV', 'production')
  vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('client', () => {
  it('getTestimonials 404 in production returns []', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(404)))
    expect(await getTestimonials()).toEqual([])
  })
  it('getTestimonials 404 in dev returns mock fixture', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(404)))
    const r = await getTestimonials()
    expect(r.length).toBeGreaterThan(0)
    expect(r[0].name).toContain('Contoh')
  })
  it('getTestimonials non-404 error still throws in production', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(500)))
    await expect(getTestimonials()).rejects.toMatchObject({ kind: 'http' })
  })
  it('getTraktir 404 in production is empty', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(404)))
    expect(await getTraktir()).toEqual({ updated_at: null, items: [] })
  })
  it('getTraktir builds url with limit', async () => {
    const f = vi.fn().mockResolvedValue(res(200, { data: { updated_at: null, items: [] } }))
    vi.stubGlobal('fetch', f)
    await getTraktir(5)
    expect(f.mock.calls[0][0]).toBe('https://api.test/web/traktir-leaderboard?limit=5')
  })
  it('getBots with no apiUrl in production throws ApiError and never fetches or mocks', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    await expect(getBots()).rejects.toBeInstanceOf(ApiError)
    expect(f).not.toHaveBeenCalled()
  })
  it('getBots with no apiUrl on a staging build uses mock', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'preview')
    expect((await getBots()).list.length).toBeGreaterThan(0)
  })
  it('getTestimonials with no apiUrl on a staging build uses mock', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'preview')
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    expect((await getTestimonials())[0].name).toContain('Contoh')
    expect(f).not.toHaveBeenCalled()
  })
  it('getBots with no apiUrl in dev uses mock', async () => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    vi.stubEnv('NODE_ENV', 'development')
    expect((await getBots()).list.length).toBeGreaterThan(0)
  })
  it('getCommands throws shape on unexpected 200 body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(200, { data: null })))
    await expect(getCommands()).rejects.toMatchObject({ kind: 'shape' })
  })
})

describe('fetchJson', () => {
  it('times out when the response never settles', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn((_u: string, init: RequestInit) => new Promise((_r, rej) => {
      init.signal?.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')))
    })))
    const p = fetchJson('https://api.test/x', { timeoutMs: 1000 })
    const assertion = expect(p).rejects.toMatchObject({ kind: 'timeout' })
    await vi.advanceTimersByTimeAsync(1001)
    await assertion
  })
  it('maps fetch rejection to network', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fail')))
    await expect(fetchJson('x')).rejects.toMatchObject({ kind: 'network' })
  })
  it('maps 404 and 500', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(res(404)).mockResolvedValueOnce(res(500)))
    await expect(fetchJson('x')).rejects.toMatchObject({ kind: 'not_found' })
    await expect(fetchJson('x')).rejects.toMatchObject({ kind: 'http' })
  })
})
