import Image from 'next/image'
import Link from 'next/link'
import { logo } from '@/lib/brand'
import { links } from '@/lib/links'
import { BackToTop } from './BackToTop'
import { FooterWordmark } from './FooterWordmark'

type FooterLink = { label: string; href: string; internal?: boolean }

const groups: { title: string; items: FooterLink[] }[] = [
  {
    title: 'SuikaBot',
    items: [
      { label: 'Commands', href: '/commands/', internal: true },
      { label: 'Status', href: '/status/', internal: true },
      { label: 'Channel WhatsApp', href: links.channel },
      { label: 'GitHub SuikaBot', href: links.github },
    ],
  },
  {
    title: 'Suika Studio',
    items: [
      { label: 'Website', href: links.studio },
      { label: 'Fekk Saldo', href: links.fekkSaldo },
      { label: 'Privacy Policy', href: links.privacy },
      { label: 'Terms of Service', href: links.terms },
    ],
  },
  {
    title: 'Komunitas',
    items: [
      { label: 'GitHub', href: links.studioGithub },
      { label: 'Instagram', href: links.studioInstagram },
      { label: 'TikTok', href: links.studioTiktok },
      { label: 'Facebook', href: links.studioFacebook },
    ],
  },
]

const linkClass = 'inline-flex min-h-11 items-center text-sm text-text/80 hover:text-text md:min-h-9'
const SUBTITLE = 'BY SUIKA STUDIO'

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-line bg-surface-2">
      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <p className="max-w-md text-lg font-medium leading-relaxed sm:text-xl">
            Bot WhatsApp buatan Suika Studio. Bikin stiker dan unduh video langsung dari chat pribadi atau grup.
          </p>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
            {groups.map((g) => (
              <div key={g.title}>
                <h2 className="mb-2 font-mono text-xs uppercase tracking-[0.08em] text-muted">{g.title}</h2>
                <ul>
                  {g.items.map((l) => (
                    <li key={l.label}>
                      {l.internal ? (
                        <Link href={l.href} className={linkClass}>
                          {l.label}
                        </Link>
                      ) : (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          {l.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Oversized wordmark; the name is already said by the logo below, so it is hidden from screen readers. */}
        <div aria-hidden="true" className="select-none pb-12 pt-6 sm:pb-16 sm:pt-8">
          <FooterWordmark />
          <div className="mt-1 flex justify-between font-sans text-[clamp(0.875rem,3.2vw,2.25rem)] font-bold leading-none">
            {SUBTITLE.split('').map((c, i) => (
              <span key={i}>{c === ' ' ? ' ' : c}</span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-6">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="SuikaBot, beranda" className="inline-flex min-h-11 items-center">
              <Image src={logo.horizontal.src} width={logo.horizontal.width} height={logo.horizontal.height} alt="SuikaBot" className="h-7 w-auto dark:hidden" />
              <Image src={logo.horizontalDark.src} width={logo.horizontalDark.width} height={logo.horizontalDark.height} alt="SuikaBot" className="hidden h-7 w-auto dark:block" />
            </Link>
            <span aria-hidden="true" className="text-muted">·</span>
            <p className="font-mono text-xs text-muted">&copy; {year} Suika Studio</p>
          </div>
          <BackToTop />
        </div>
      </div>
    </footer>
  )
}
