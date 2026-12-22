type Props = {
  paused: boolean
  onToggle: () => void
  pauseLabel: string
  playLabel: string
  // compact: small circle inside the 44px tap target; regular: the full 44px circle is visible.
  size?: 'compact' | 'regular'
}

export function PauseButton({ paused, onToggle, pauseLabel, playLabel, size = 'regular' }: Props) {
  const circle =
    size === 'compact'
      ? 'size-8 border-line bg-surface/80 text-text/80 group-hover:bg-surface-2 group-hover:text-text'
      : 'size-11 border-line bg-surface text-text group-hover:bg-surface-2'
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={paused ? playLabel : pauseLabel}
      className="group inline-flex size-11 shrink-0 items-center justify-center rounded-full"
    >
      <span className={`grid place-items-center rounded-full border ${circle}`}>
        <svg width={size === 'compact' ? 12 : 14} height={size === 'compact' ? 12 : 14} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          {paused ? (
            <path d="M4.5 2.8v10.4a.6.6 0 0 0 .92.5l8.1-5.2a.6.6 0 0 0 0-1L5.42 2.3a.6.6 0 0 0-.92.5z" />
          ) : (
            <path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" />
          )}
        </svg>
      </span>
    </button>
  )
}
