type Props = {
  state: 'loading' | 'empty' | 'error'
  emptyText?: string
  errorText?: string
  onRetry?: () => void
}

export function SectionState({ state, emptyText, errorText, onRetry }: Props) {
  if (state === 'loading') {
    return (
      <div role="status" aria-live="polite" className="rounded-2xl border border-line bg-surface-2 p-6 text-muted">
        <span className="inline-block size-2 animate-pulse rounded-full bg-green" aria-hidden="true" />{' '}
        Memuat data
      </div>
    )
  }
  if (state === 'empty') {
    return (
      <div className="rounded-2xl border border-line bg-surface-2 p-6 text-muted">
        {emptyText ?? 'Belum ada data.'}
      </div>
    )
  }
  return (
    <div role="alert" className="rounded-2xl border border-red bg-surface p-6 text-text">
      <p>{errorText ?? 'Data belum bisa dimuat.'}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex min-h-11 items-center rounded-full border border-line px-5 font-medium text-green-text"
        >
          Coba lagi
        </button>
      ) : null}
    </div>
  )
}
