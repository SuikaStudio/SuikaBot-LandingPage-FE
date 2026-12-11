import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRemote } from '@/lib/hooks/useRemote'

afterEach(() => vi.useRealTimers())

describe('useRemote', () => {
  it('loading then success', async () => {
    const { result } = renderHook(() => useRemote(() => Promise.resolve(5)))
    expect(result.current.state).toBe('loading')
    await waitFor(() => expect(result.current.state).toBe('success'))
    expect(result.current.data).toBe(5)
    expect(result.current.loadedAt).toBeInstanceOf(Date)
  })
  it('error when loader rejects', async () => {
    const { result } = renderHook(() => useRemote(() => Promise.reject(new Error('x'))))
    await waitFor(() => expect(result.current.state).toBe('error'))
  })
  it('empty when isEmpty is true', async () => {
    const { result } = renderHook(() => useRemote(() => Promise.resolve([]), { isEmpty: (d) => d.length === 0 }))
    await waitFor(() => expect(result.current.state).toBe('empty'))
  })
  it('reload loads again', async () => {
    const load = vi.fn().mockResolvedValue(1)
    const { result } = renderHook(() => useRemote(load))
    await waitFor(() => expect(result.current.state).toBe('success'))
    act(() => result.current.reload())
    await waitFor(() => expect(load).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(result.current.state).toBe('success'))
  })
  it('refreshMs reloads only when visible', async () => {
    vi.useFakeTimers()
    const load = vi.fn().mockResolvedValue(1)
    let vis: DocumentVisibilityState = 'hidden'
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => vis)
    renderHook(() => useRemote(load, { refreshMs: 1000 }))
    await act(async () => { await vi.advanceTimersByTimeAsync(0) })
    expect(load).toHaveBeenCalledTimes(1)
    await act(async () => { await vi.advanceTimersByTimeAsync(2500) })
    expect(load).toHaveBeenCalledTimes(1)
    vis = 'visible'
    await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
    expect(load).toHaveBeenCalledTimes(2)
  })
})
