import Link from 'next/link'
import type { Command, CommandsData } from '@/lib/api/types'
import { featuredCommands } from '@/lib/commands'
import { SectionShell } from './SectionShell'

export function FeaturedCommands({ data }: { data: CommandsData }) {
  const picked = featuredCommands(data)
  const groups = data.categories
    .map((cat) => ({ cat, items: picked.filter((c) => c.category === cat.id) }))
    .filter((g) => g.items.length > 0)
  const known = new Set(data.categories.map((c) => c.id))
  const orphans = picked.filter((c) => !known.has(c.category))
  if (orphans.length > 0) groups.push({ cat: { id: '_', name: 'Lainnya', description: null }, items: orphans })

  return (
    <SectionShell id="fitur" label="Fitur unggulan" title="Yang bisa kamu minta dari SuikaBot" className="py-14 md:py-20">
      <div className="space-y-8">
        {groups.map(({ cat, items }) => (
          <div key={cat.id}>
            <h3 className="mb-3 text-sm font-medium text-muted">{cat.name}</h3>
            <ul className="grid gap-4 md:grid-cols-2">
              {items.map((c, i) => (
                <li
                  key={c.name}
                  className={`rounded-2xl border border-line p-5 ${i === 0 ? 'bg-surface-2' : 'bg-surface'}`}
                >
                  <CommandCard c={c} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Link
        href="/commands"
        className="mt-8 inline-flex min-h-11 items-center rounded-full border border-line px-5 font-medium text-green-text hover:bg-surface-2"
      >
        Lihat semua command
      </Link>
    </SectionShell>
  )
}

function CommandCard({ c }: { c: Command }) {
  return (
    <>
      <p className="font-mono text-lg font-medium">{c.name}</p>
      {c.title ? <p className="mt-1 font-medium">{c.title}</p> : null}
      {c.description ? <p className="mt-1 text-muted">{c.description}</p> : null}
    </>
  )
}
