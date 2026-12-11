'use client'

import { scrollToTop } from './SmoothScroll'

export function BackToTop() {
  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault()
        scrollToTop()
      }}
      aria-label="Kembali ke atas"
      title="Kembali ke atas"
      className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-text hover:bg-surface-2"
    >
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10 16V4M4.5 9.5 10 4l5.5 5.5" />
      </svg>
    </a>
  )
}
