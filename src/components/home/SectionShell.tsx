import { Reveal } from '@/components/ui/Reveal'

type Props = {
  id: string
  label: string
  title: string
  children: React.ReactNode
  className?: string
  center?: boolean
}

export function SectionShell({ id, label, title, children, className = '', center = false }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`mx-auto max-w-6xl px-4 sm:px-6 ${className}`}>
      <Reveal>
        <p className={`mb-2 font-mono text-xs uppercase tracking-[0.06em] text-green-text ${center ? 'text-center' : ''}`}>{label}</p>
        <h2 id={`${id}-title`} className={`mb-6 text-2xl font-medium tracking-tight sm:text-3xl ${center ? 'text-center' : ''}`}>
          {title}
        </h2>
        {children}
      </Reveal>
    </section>
  )
}
