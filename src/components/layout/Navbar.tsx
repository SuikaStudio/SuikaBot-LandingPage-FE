'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'
import { logo } from '@/lib/brand'
import { links } from '@/lib/links'
import { track } from '@/lib/track'
import { ThemeToggle } from './ThemeToggle'

const navLinks = [
  { href: '/commands/', label: 'Commands' },
  { href: '/status/', label: 'Status' },
]

const linkClass = 'inline-flex min-h-11 items-center rounded-full px-4 text-text hover:bg-surface-2'

// The hero and "Cara pakai" already open a chat with the bot; the navbar points to the update channel instead.
function ChannelLink() {
  return (
    <a
      href={links.channel}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track('channel_click', { location: 'navbar' })}
      className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-lime px-4 text-sm font-medium text-ink transition-[filter] hover:brightness-95 sm:px-5"
    >
      <WhatsAppIcon />
      Channel WA
      <span className="sr-only"> (buka di tab baru)</span>
    </a>
  )
}

export function Navbar() {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95">
      <nav aria-label="Utama" className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:px-6">
        <Link href="/" aria-label="SuikaBot, beranda" className="mr-auto inline-flex min-h-11 shrink-0 items-center">
          <Image
            src={logo.horizontal.src}
            width={logo.horizontal.width}
            height={logo.horizontal.height}
            alt="SuikaBot"
            className="h-8 w-auto dark:hidden"
          />
          <Image
            src={logo.horizontalDark.src}
            width={logo.horizontalDark.width}
            height={logo.horizontalDark.height}
            alt="SuikaBot"
            className="hidden h-8 w-auto dark:block"
            // Dark is the default theme, so only this copy is preloaded; the hidden light copy loads when it is shown.
            priority
          />
        </Link>
        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={linkClass}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="hidden md:block">
          <ThemeToggle />
        </div>
        {/* Below 360px the logo, this link and the menu toggle no longer fit one row, so it moves into the menu. */}
        <div className="hidden min-[360px]:block">
          <ChannelLink />
        </div>
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="Menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex size-11 items-center justify-center rounded-full border border-line md:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
          </svg>
        </button>
      </nav>
      {open ? (
        <ul id="mobile-menu" className="border-t border-line px-4 pb-3 md:hidden">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setOpen(false)} className={`${linkClass} w-full`}>
                {l.label}
              </Link>
            </li>
          ))}
          <li className="mt-2 min-[360px]:hidden">
            <ChannelLink />
          </li>
          <li className="mt-2 border-t border-line pt-3">
            <ThemeToggle withLabel />
          </li>
        </ul>
      ) : null}
    </header>
  )
}
