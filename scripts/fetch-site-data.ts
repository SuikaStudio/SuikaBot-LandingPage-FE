import { existsSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { parseSiteData } from '../src/lib/api/parse'
import type { SiteData } from '../src/lib/api/types'

export type Fetched = { ok: true; body: string } | { ok: false; reason: string }

export type Resolution =
  | { action: 'keep' }
  | { action: 'write'; data: SiteData }
  | { action: 'fail'; message: string }

const SNAPSHOT_PATH = resolve(process.cwd(), 'src/data/site-data.snapshot.json')

export function resolveSiteData(url: string | null, fetched: Fetched | null): Resolution {
  if (!url) return { action: 'keep' }
  const fail = (reason: string): Resolution => ({ action: 'fail', message: `[fetch-site-data] ${reason}` })
  if (!fetched) return fail('Data situs tidak diambil dari SITE_DATA_URL.')
  if (!fetched.ok) return fail(`Gagal mengambil SITE_DATA_URL (${fetched.reason}).`)
  let json: unknown
  try {
    json = JSON.parse(fetched.body)
  } catch {
    return fail('Respons SITE_DATA_URL bukan JSON, cek deploy Web App dan aksesnya (Anyone).')
  }
  try {
    return { action: 'write', data: parseSiteData(json) }
  } catch (err) {
    return fail(`Bentuk data situs tidak valid. ${String(err)}`)
  }
}

async function fetchRemote(url: string): Promise<Fetched> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000), redirect: 'follow' })
    if (!res.ok) return { ok: false, reason: `HTTP ${res.status}` }
    return { ok: true, body: await res.text() }
  } catch (err) {
    return { ok: false, reason: String(err) }
  }
}

async function main(): Promise<void> {
  if (existsSync('.env')) process.loadEnvFile('.env')
  const url = process.env.SITE_DATA_URL?.trim() || null
  const result = resolveSiteData(url, url ? await fetchRemote(url) : null)
  if (result.action === 'keep') {
    console.log('[fetch-site-data] SITE_DATA_URL kosong, memakai snapshot yang di-commit.')
  } else if (result.action === 'write') {
    writeFileSync(SNAPSHOT_PATH, JSON.stringify(result.data, null, 2) + '\n')
    console.log(
      `[fetch-site-data] snapshot diperbarui (${result.data.testimonials.length} testimoni, ${result.data.traktir.items.length} traktir).`,
    )
  } else {
    console.error(result.message)
    process.exit(1)
  }
  process.exit(0)
}

const entry = process.argv[1]
if (entry && resolve(entry) === fileURLToPath(import.meta.url)) {
  void main()
}
