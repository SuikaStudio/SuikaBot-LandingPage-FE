'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type RemoteState = 'loading' | 'success' | 'empty' | 'error'

export function useRemote<T>(
  load: () => Promise<T>,
  opts: { isEmpty?: (d: T) => boolean; refreshMs?: number } = {},
): { state: RemoteState; data: T | null; reload: () => void; loadedAt: Date | null; error: boolean } {
  const [state, setState] = useState<RemoteState>('loading')
  const [data, setData] = useState<T | null>(null)
  const [loadedAt, setLoadedAt] = useState<Date | null>(null)
  const [error, setError] = useState(false)
  const [tick, setTick] = useState(0)
  const hasData = useRef(false)
  const loadRef = useRef(load)
  const emptyRef = useRef(opts.isEmpty)
  useEffect(() => {
    loadRef.current = load
    emptyRef.current = opts.isEmpty
  })

  useEffect(() => {
    let cancelled = false
    loadRef.current().then(
      (d) => {
        if (cancelled) return
        hasData.current = true
        setData(d)
        setError(false)
        setLoadedAt(new Date())
        setState(emptyRef.current?.(d) ? 'empty' : 'success')
      },
      () => {
        if (cancelled) return
        setError(true)
        if (!hasData.current) setState('error')
      },
    )
    return () => {
      cancelled = true
    }
  }, [tick])

  const { refreshMs } = opts
  useEffect(() => {
    if (!refreshMs) return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') setTick((t) => t + 1)
    }, refreshMs)
    return () => clearInterval(id)
  }, [refreshMs])

  const reload = useCallback(() => {
    if (!hasData.current) setState('loading')
    setTick((t) => t + 1)
  }, [])

  return { state, data, reload, loadedAt, error }
}
