import { links } from '@/lib/links'

const linkClass = 'inline-flex min-h-11 items-center text-green-text underline-offset-4 hover:underline'

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-line bg-surface-2">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <p className="text-muted">
          by{' '}
          <a href={links.studio} target="_blank" rel="noopener noreferrer" className="font-medium text-green-text underline-offset-4 hover:underline">
            Suika Studio
          </a>
        </p>
        <ul className="flex flex-wrap gap-x-5">
          <li><a href={links.channel} target="_blank" rel="noopener noreferrer" className={linkClass}>Channel WhatsApp</a></li>
          <li><a href={links.github} target="_blank" rel="noopener noreferrer" className={linkClass}>GitHub</a></li>
          <li><a href={links.privacy} target="_blank" rel="noopener noreferrer" className={linkClass}>Privacy Policy</a></li>
          <li><a href={links.terms} target="_blank" rel="noopener noreferrer" className={linkClass}>Terms of Service</a></li>
        </ul>
        <p className="font-mono text-sm text-muted">&copy; {year} Suika Studio</p>
      </div>
    </footer>
  )
}
