'use client'

import { useEffect, useMemo, useState } from 'react'
import { getCommands } from '@/lib/api/client'
import type { CommandsData } from '@/lib/api/types'
import { readFilters, searchCommands, writeFilters, type CommandFilters } from '@/lib/commands'
import { CommandCard } from './CommandCard'

const empty: CommandFilters = { q: '', kategori: null, tempat: null }

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${
    active ? 'border-green-text bg-green-text text-surface' : 'border-line bg-surface text-text hover:bg-surface-2'
  }`

// The first render uses empty filters so the static HTML carries the full list.
// URL filters are applied after mount, and the browser refresh only replaces the list when it returns commands.
export function CommandsExplorer({ initial }: { initial: CommandsData }) {
  const [data, setData] = useState(initial)
  const [filters, setFilters] = useState<CommandFilters>(empty)

  useEffect(() => {
    let alive = true
    // Deferred so the URL read is not a synchronous setState inside the effect.
    queueMicrotask(() => {
      if (alive) setFilters(readFilters(new URLSearchParams(window.location.search), initial.categories))
    })
    getCommands().then(
      (fresh) => {
        if (alive && fresh.commands.length > 0) setData(fresh)
      },
      () => {},
    )
    return () => {
      alive = false
    }
  }, [initial])

  function update(next: CommandFilters) {
    setFilters(next)
    window.history.replaceState(null, '', `${window.location.pathname}${writeFilters(next)}`)
  }

  const results = useMemo(() => searchCommands(data, filters), [data, filters])
  const groups = useMemo(() => {
    const known = new Set(data.categories.map((c) => c.id))
    const g = data.categories
      .map((cat) => ({ id: cat.id, name: cat.name, items: results.filter((c) => c.category === cat.id) }))
      .filter((x) => x.items.length > 0)
    const orphans = results.filter((c) => !known.has(c.category))
    if (orphans.length > 0) g.push({ id: '_lainnya', name: 'Lainnya', items: orphans })
    return g
  }, [data.categories, results])

  const filtered = filters.q.trim() !== '' || filters.kategori !== null || filters.tempat !== null

  return (
    <div>
      <div className="space-y-4">
        <div>
          <label htmlFor="cmd-search" className="mb-1 block text-sm font-medium">
            Cari command
          </label>
          <input
            id="cmd-search"
            type="search"
            value={filters.q}
            onChange={(e) => update({ ...filters, q: e.target.value })}
            placeholder="Nama command, alias, atau platform"
            className="min-h-11 w-full rounded-xl border border-line bg-surface px-4 text-text placeholder:text-muted"
          />
        </div>

        <div role="group" aria-label="Kategori" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={filters.kategori === null} className={chip(filters.kategori === null)} onClick={() => update({ ...filters, kategori: null })}>
            Semua kategori
          </button>
          {data.categories.map((cat) => (
            <button key={cat.id} type="button" aria-pressed={filters.kategori === cat.id} className={chip(filters.kategori === cat.id)} onClick={() => update({ ...filters, kategori: cat.id })}>
              {cat.name}
            </button>
          ))}
        </div>

        <div role="group" aria-label="Tempat pakai" className="flex flex-wrap gap-2">
          {([[null, 'Semua tempat'], ['private', 'Chat pribadi'], ['group', 'Grup']] as const).map(([v, label]) => (
            <button key={label} type="button" aria-pressed={filters.tempat === v} className={chip(filters.tempat === v)} onClick={() => update({ ...filters, tempat: v })}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="mt-4 text-sm text-muted">
        {results.length} dari {data.commands.length} command
      </p>

      {results.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-line bg-surface-2 p-6">
          <p className="font-medium">Command tidak ditemukan</p>
          <p className="mt-1 text-muted">Coba kata lain atau ubah filter.</p>
          {filtered ? (
            <button type="button" onClick={() => update(empty)} className="mt-3 inline-flex min-h-11 items-center rounded-full border border-line px-5 font-medium text-green-text hover:bg-surface">
              Hapus filter
            </button>
          ) : null}
        </div>
      ) : (
        <div className="mt-4 space-y-8">
          {groups.map((g) => (
            <section key={g.id} aria-label={g.name}>
              <h2 className="mb-3 text-sm font-medium text-muted">{g.name}</h2>
              <ul className="grid gap-4 md:grid-cols-2">
                {g.items.map((c, i) => (
                  <CommandCard key={c.name} c={c} highlight={i === 0} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
