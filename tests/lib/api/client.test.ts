import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getBots, getCommands } from '@/lib/api/client'
import { fetchJson } from '@/lib/api/http'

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
  it.each(['production', 'preview'])('getBots with no apiUrl (%s) lists only SuikaBot-1 and never fetches', async (env) => {
    vi.stubEnv('NEXT_PUBLIC_API_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', env)
    const f = vi.fn()
    vi.stubGlobal('fetch', f)
    const bots = await getBots()
    expect(bots.list).toEqual([
      { name: 'SuikaBot-1', status: true, reason: null, bot_id: '6285117846646', created_at: '2026-01-01T00:00:00Z' },
    ])
    expect(bots.active?.bot_id).toBe('6285117846646')
    expect(f).not.toHaveBeenCalled()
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
