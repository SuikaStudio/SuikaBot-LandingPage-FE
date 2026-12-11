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
  it('keeps loaded data when a refresh fails, and clears error on success', async () => {
    const load = vi.fn().mockResolvedValueOnce(1).mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce(2)
    const { result } = renderHook(() => useRemote(load))
    await waitFor(() => expect(result.current.state).toBe('success'))
    expect(result.current.error).toBe(false)
    act(() => result.current.reload())
    await waitFor(() => expect(result.current.error).toBe(true))
    expect(result.current.state).toBe('success')
    expect(result.current.data).toBe(1)
    act(() => result.current.reload())
    await waitFor(() => expect(result.current.data).toBe(2))
    expect(result.current.error).toBe(false)
    expect(result.current.state).toBe('success')
  })
  it('keeps empty state when refresh fails after an empty load', async () => {
    const load = vi.fn().mockResolvedValueOnce([]).mockRejectedValueOnce(new Error('x'))
    const { result } = renderHook(() => useRemote(load, { isEmpty: (d: never[]) => d.length === 0 }))
    await waitFor(() => expect(result.current.state).toBe('empty'))
    act(() => result.current.reload())
    await waitFor(() => expect(result.current.error).toBe(true))
    expect(result.current.state).toBe('empty')
  })
  it('first failure gives error state with error flag', async () => {
    const { result } = renderHook(() => useRemote(() => Promise.reject(new Error('x'))))
    await waitFor(() => expect(result.current.state).toBe('error'))
    expect(result.current.error).toBe(true)
    expect(result.current.data).toBeNull()
  })
  it('reload with existing data does not flash loading', async () => {
    let resolve!: (n: number) => void
    const load = vi.fn().mockResolvedValueOnce(1).mockImplementationOnce(() => new Promise<number>((r) => (resolve = r)))
    const { result } = renderHook(() => useRemote(load))
    await waitFor(() => expect(result.current.state).toBe('success'))
    act(() => result.current.reload())
    expect(result.current.state).toBe('success')
    expect(result.current.data).toBe(1)
    await act(async () => resolve(3))
    await waitFor(() => expect(result.current.data).toBe(3))
  })
})
