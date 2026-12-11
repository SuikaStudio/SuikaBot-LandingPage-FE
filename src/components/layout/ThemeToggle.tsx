'use client'

import { useId, useState } from 'react'
import { setTheme, useTheme, type Theme } from '@/lib/theme'

const SEED_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]

// The icon shows the current mode: a crescent slice at night, a whole slice with seeds as sun rays by day.
function WatermelonIcon({ theme }: { theme: Theme }) {
  // useId output can hold characters that break url(#id), so keep only the safe ones.
  const maskId = `wm${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  if (theme === 'light') {
    return (
      <svg viewBox="0 0 40 40" className="size-7" aria-hidden="true" data-icon="sun">
        <circle cx="20" cy="20" r="17" fill="#6a994e" />
        <circle cx="20" cy="20" r="14.5" fill="#f4f0d7" />
        <circle cx="20" cy="20" r="12.5" fill="#f25e5e" />
        <g fill="#1b240f">
          {SEED_ANGLES.map((a) => (
            <ellipse key={a} cx="20" cy="12" rx="1.1" ry="2" transform={`rotate(${a} 20 20)`} />
          ))}
        </g>
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 40 40" className="size-7" aria-hidden="true" data-icon="moon">
      <defs>
        <mask id={maskId}>
          <rect width="40" height="40" fill="#fff" />
          <circle cx="28" cy="12" r="14" fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <circle cx="20" cy="20" r="17" fill="#6a994e" />
        <circle cx="20" cy="20" r="14.5" fill="#f4f0d7" />
        <circle cx="20" cy="20" r="12.5" fill="#f25e5e" />
        <g fill="#1b240f">
          <ellipse cx="11" cy="22" rx="1.1" ry="2" transform="rotate(20 11 22)" />
          <ellipse cx="17" cy="29" rx="1.1" ry="2" transform="rotate(50 17 29)" />
          <ellipse cx="25" cy="30" rx="1.1" ry="2" transform="rotate(80 25 30)" />
        </g>
      </g>
      <g fill="#f2c94c">
        <circle cx="30" cy="9" r="1.5" />
        <circle cx="35" cy="17" r="1.1" />
      </g>
    </svg>
  )
}

export function ThemeToggle({ withLabel = false, className = '' }: { withLabel?: boolean; className?: string }) {
  const theme = useTheme()
  const [spins, setSpins] = useState(0)
  const next = theme === 'dark' ? 'light' : 'dark'
  const label = next === 'light' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'
  // The visible text stays short; the full action is still in the accessible name, which contains it.
  const short = next === 'light' ? 'Mode terang' : 'Mode gelap'

  return (
    <button
      type="button"
      onClick={() => {
        setTheme(next)
        setSpins((n) => n + 1)
      }}
      aria-label={label}
      title={withLabel ? undefined : label}
      className={`inline-flex min-h-11 items-center gap-3 rounded-full border border-line bg-surface text-text hover:bg-surface-2 ${
        withLabel ? 'pl-2 pr-4' : 'size-11 justify-center'
      } ${className}`}
    >
      {/* Remounting on each click replays the spin. */}
      <span key={spins} className={`inline-flex ${spins > 0 ? 'theme-spin' : ''}`}>
        <WatermelonIcon theme={theme} />
      </span>
      {withLabel && <span className="text-sm">{short}</span>}
    </button>
  )
}
