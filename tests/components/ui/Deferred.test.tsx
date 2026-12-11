import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

type Callback = (entries: { isIntersecting: boolean }[]) => void

describe('Deferred', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  it('waits for the section to come near the viewport before rendering it live', async () => {
    let fire: Callback = () => {}
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: Callback) {
          fire = cb
        }
        observe() {}
        disconnect() {}
      },
    )
    const { Deferred } = await import('@/components/ui/Deferred')
    render(
      <Deferred>
        <p>isi section</p>
      </Deferred>,
    )
    expect(screen.queryByText('isi section')).toBeNull()
    act(() => fire([{ isIntersecting: true }]))
    expect(screen.getByText('isi section')).toBeInTheDocument()
  })

  it('renders right away once the app has hydrated, as on client navigation', async () => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        disconnect() {}
      },
    )
    const { Deferred } = await import('@/components/ui/Deferred')
    const first = render(
      <Deferred>
        <p>pertama</p>
      </Deferred>,
    )
    first.unmount()
    render(
      <Deferred>
        <p>kedua</p>
      </Deferred>,
    )
    expect(screen.getByText('kedua')).toBeInTheDocument()
  })
})
