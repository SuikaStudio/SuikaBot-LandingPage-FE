import type { Command, CommandsData } from '@/lib/api/types'

// Flagged commands first. With no flag at all, the first command of each category stands in.
export function featuredCommands(data: CommandsData, max = 8): Command[] {
  const flagged = data.commands.filter((c) => c.is_featured)
  if (flagged.length > 0) return flagged.slice(0, max)
  const seen = new Set<string>()
  const firsts: Command[] = []
  for (const c of data.commands) {
    if (seen.has(c.category)) continue
    seen.add(c.category)
    firsts.push(c)
  }
  return firsts.slice(0, max)
}

import type { CommandCategory } from '@/lib/api/types'

export type CommandFilters = { q: string; kategori: string | null; tempat: 'private' | 'group' | null }

// Unknown kategori or tempat values resolve to null so a stale or hand-edited URL shows the full list.
export function readFilters(params: URLSearchParams, categories: CommandCategory[]): CommandFilters {
  const kategori = params.get('kategori')
  const tempat = params.get('tempat')
  return {
    q: params.get('q') ?? '',
    kategori: kategori && categories.some((c) => c.id === kategori) ? kategori : null,
    tempat: tempat === 'private' || tempat === 'group' ? tempat : null,
  }
}

export function writeFilters(f: CommandFilters): string {
  const p = new URLSearchParams()
  const q = f.q.trim()
  if (q) p.set('q', q)
  if (f.kategori) p.set('kategori', f.kategori)
  if (f.tempat) p.set('tempat', f.tempat)
  const s = p.toString()
  return s ? `?${s}` : ''
}

export function searchCommands(data: CommandsData, f: CommandFilters): Command[] {
  const q = f.q.trim().toLowerCase()
  return data.commands.filter((c) => {
    if (f.kategori && c.category !== f.kategori) return false
    if (f.tempat && !c.scope.includes(f.tempat)) return false
    if (!q) return true
    const haystack = [c.name, ...c.aliases, c.title ?? '', c.description ?? '', ...c.platforms]
    return haystack.some((s) => s.toLowerCase().includes(q))
  })
}
