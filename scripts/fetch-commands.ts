import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { parseCommands } from '../src/lib/api/parse'
import type { CommandsData } from '../src/lib/api/types'

export type Resolved = {
  data: CommandsData
  source: 'api' | 'committed'
  warning: string | null
}

const SNAPSHOT_PATH = resolve(process.cwd(), 'src/data/commands.snapshot.json')

export function resolveSnapshot(fetched: unknown | null, current: CommandsData): Resolved {
  const fallback = (reason: string): Resolved => ({
    data: current,
    source: 'committed',
    warning: `[fetch-commands] ${reason}, memakai snapshot yang di-commit.`,
  })
  if (fetched === null || fetched === undefined) return fallback('Data command dari API tidak tersedia')
  let parsed: CommandsData
  try {
    parsed = parseCommands(fetched)
  } catch {
    return fallback('Bentuk data command dari API tidak valid')
  }
  if (parsed.commands.length === 0) return fallback('Data command dari API kosong')
  return { data: parsed, source: 'api', warning: null }
}

function readCurrent(): CommandsData {
  return parseCommands(JSON.parse(readFileSync(SNAPSHOT_PATH, 'utf8')))
}

async function fetchRemote(base: string): Promise<unknown | null> {
  try {
    const res = await fetch(`${base.replace(/\/+$/, '')}/web/commands`, {
      signal: AbortSignal.timeout(10_000),
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

async function main(): Promise<void> {
  try {
    if (existsSync('.env')) process.loadEnvFile('.env')
    const current = readCurrent()
    const base = process.env.NEXT_PUBLIC_API_URL?.trim()
    const fetched = base ? await fetchRemote(base) : null
    const result = resolveSnapshot(fetched, current)
    if (result.warning) console.warn(result.warning)
    if (result.source === 'api') {
      writeFileSync(SNAPSHOT_PATH, JSON.stringify({ data: result.data }, null, 2) + '\n')
      console.log(`[fetch-commands] snapshot diperbarui dari API (${result.data.commands.length} command).`)
    }
  } catch (err) {
    console.warn(`[fetch-commands] gagal, memakai snapshot yang di-commit. ${String(err)}`)
  }
  process.exit(0)
}

const entry = process.argv[1]
if (entry && resolve(entry) === fileURLToPath(import.meta.url)) {
  void main()
}
