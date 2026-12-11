'use client'

import { useEffect, useMemo, useState } from 'react'
import { getCommands } from '@/lib/api/client'
import type { CommandsData } from '@/lib/api/types'
import { readFilters, searchCommands, writeFilters, type CommandFilters } from '@/lib/commands'
import { CommandRow } from './CommandRow'

const empty: CommandFilters = { q: '', kategori: null, tempat: null }

type Sort = { key: 'name' | 'category'; dir: 'asc' | 'desc' }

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

  const [sort, setSort] = useState<Sort>({ key: 'category', dir: 'asc' })
  const results = useMemo(() => searchCommands(data, filters), [data, filters])
  const catName = useMemo(() => new Map(data.categories.map((c) => [c.id, c.name])), [data.categories])
  const rows = useMemo(() => {
    // Category order follows the API's category list; unknown categories go last as "Lainnya".
    const order = new Map(data.categories.map((c, i) => [c.id, i]))
    const rank = (c: { category: string }) => order.get(c.category) ?? Number.MAX_SAFE_INTEGER
    const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'id')
    const sorted = [...results].sort((a, b) =>
      sort.key === 'name' ? byName(a, b) : rank(a) - rank(b),
    )
    return sort.dir === 'desc' ? sorted.reverse() : sorted
  }, [data.categories, results, sort])

  const toggleSort = (key: Sort['key']) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }))
  const ariaSort = (key: Sort['key']) => (sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none')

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

      <div className="mt-4 flex flex-wrap gap-x-2 text-sm text-muted">
        <p role="status">
          {results.length} dari {data.commands.length} command
        </p>
        <p className="md:hidden">· geser tabel ke samping untuk kolom lainnya</p>
      </div>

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
        <div className="relative mt-4 overflow-x-auto overscroll-x-contain rounded-2xl border border-text/15">
          {/* relative: keeps the absolutely positioned sr-only labels inside the scroller, or they widen the whole page. */}
          <table className="w-full min-w-[760px] border-collapse text-left md:min-w-0">
            <caption className="sr-only">Daftar command SuikaBot. Tekan nama command untuk melihat detail.</caption>
            <thead className="bg-surface-2 text-sm">
              <tr>
                <th scope="col" aria-sort={ariaSort('name')} className="sticky left-0 z-10 w-[18%] bg-surface-2 px-4 py-1 shadow-[1px_0_0_var(--color-line)] md:static md:shadow-none">
                  <SortButton label="Command" active={sort.key === 'name'} dir={sort.dir} onClick={() => toggleSort('name')} />
                </th>
                <th scope="col" className="px-4 py-3 font-medium">Fungsi</th>
                <th scope="col" aria-sort={ariaSort('category')} className="px-4 py-1">
                  <SortButton label="Kategori" active={sort.key === 'category'} dir={sort.dir} onClick={() => toggleSort('category')} />
                </th>
                <th scope="col" className="px-4 py-3 font-medium">Tempat</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <CommandRow key={c.name} c={c} categoryName={catName.get(c.category) ?? 'Lainnya'} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function SortButton({ label, active, dir, onClick }: { label: string; active: boolean; dir: 'asc' | 'desc'; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex min-h-11 items-center gap-1.5 font-medium hover:text-green-text">
      {label}
      <svg viewBox="0 0 12 12" aria-hidden="true" className={`size-3 ${active ? 'text-green-text' : 'text-muted'}`}>
        <path d="M6 2.5L9 5.5H3z" fill="currentColor" opacity={active && dir === 'desc' ? 0.3 : 1} />
        <path d="M6 9.5L3 6.5H9z" fill="currentColor" opacity={active && dir === 'asc' ? 0.3 : 1} />
      </svg>
      <span className="sr-only">, urutkan</span>
    </button>
  )
}
