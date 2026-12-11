export type ApiErrorKind = 'timeout' | 'http' | 'network' | 'not_found' | 'shape'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  constructor(kind: ApiErrorKind, message?: string, status?: number) {
    super(message ?? kind)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

export async function fetchJson<T>(url: string, opts: { timeoutMs?: number } = {}): Promise<T> {
  const timeoutMs = opts.timeoutMs ?? 8000
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
    if (res.status === 404) throw new ApiError('not_found', `404 ${url}`, 404)
    if (!res.ok) throw new ApiError('http', `HTTP ${res.status} ${url}`, res.status)
    try {
      return (await res.json()) as T
    } catch {
      if (timedOut) throw new ApiError('timeout', `Timeout ${url}`)
      throw new ApiError('shape', `Invalid JSON ${url}`)
    }
  } catch (e) {
    if (e instanceof ApiError) throw e
    if (timedOut) throw new ApiError('timeout', `Timeout ${url}`)
    throw new ApiError('network', e instanceof Error ? e.message : 'network error')
  } finally {
    clearTimeout(timer)
  }
}
