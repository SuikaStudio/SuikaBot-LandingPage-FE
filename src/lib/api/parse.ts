import { toWaNumber } from '@/lib/bots'
import { ApiError } from './http'
import type {
  Bot, BotList, Command, CommandCategory, CommandMode, CommandOption, CommandsData,
  Identities, SiteData, Testimonial, Traktir, TraktirEntry,
} from './types'

type Obj = Record<string, unknown>

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null)
const strOrNull = (v: unknown): string | null => {
  const s = str(v)
  return s && s.trim() ? s : null
}
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
const shape = (what: string): never => {
  throw new ApiError('shape', `Unexpected shape: ${what}`)
}
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

function unwrap(json: unknown): unknown {
  if (!isObj(json)) return shape('root is not an object')
  return json.data
}

function parseBot(v: unknown): Bot | null {
  if (!isObj(v)) return null
  const bot_id = typeof v.bot_id === 'number' ? String(v.bot_id) : str(v.bot_id)
  const name = str(v.name)
  if (bot_id === null || name === null) return null
  const bot: Bot = {
    name,
    status: v.status === true,
    reason: str(v.reason),
    bot_id,
    created_at: str(v.created_at) ?? '',
  }
  const version = str(v.version)
  if (version) bot.version = version
  return bot
}

export function parseBots(json: unknown): BotList {
  const data = unwrap(json)
  if (!isObj(data) || !Array.isArray(data.suikaBotList)) return shape('suikaBotList')
  const list = data.suikaBotList.map(parseBot).filter((b): b is Bot => b !== null)
  const act = isObj(data.suikaActive) ? data.suikaActive : null
  const version = act ? strOrNull(act.version) : null
  const activeId = act ? (typeof act.bot_id === 'number' ? String(act.bot_id) : str(act.bot_id)) : null
  const activeDigits = activeId ? toWaNumber(activeId) : ''
  const active = activeDigits ? (list.find((b) => toWaNumber(b.bot_id) === activeDigits) ?? null) : null
  return { list, active, version }
}

export function parseIdentities(json: unknown): Identities {
  if (!isObj(json)) return shape('identities root')
  const total = num(json.total)
  const detail = json.detail
  if (total === null || !Array.isArray(detail) || detail.length < 2) return shape('identities detail')
  const personal = isObj(detail[0]) ? num(detail[0].total) : null
  const group = isObj(detail[1]) ? num(detail[1].total) : null
  if (personal === null || group === null) return shape('identities detail totals')
  return { total, personal, group }
}

export function parseTestimonials(json: unknown): Testimonial[] {
  const data = unwrap(json)
  if (!Array.isArray(data)) return shape('testimonials')
  const out: Testimonial[] = []
  for (const t of data) {
    if (!isObj(t)) continue
    const id = typeof t.id === 'number' ? String(t.id) : str(t.id)
    const name = strOrNull(t.name)
    const message = strOrNull(t.message)
    if (!id || !name || !message) continue
    out.push({ id, name, label: strOrNull(t.label), message, created_at: str(t.created_at) ?? '' })
  }
  return out
}

export function parseTraktir(json: unknown): Traktir {
  const data = unwrap(json)
  if (!isObj(data) || !Array.isArray(data.items)) return shape('traktir')
  const items: TraktirEntry[] = []
  for (const i of data.items) {
    if (!isObj(i)) continue
    const rank = num(i.rank)
    const name = strOrNull(i.name)
    const total_amount = num(i.total_amount)
    if (rank === null || !name || total_amount === null) continue
    const avatar = strOrNull(i.avatar_url)
    items.push({ rank, name, total_amount, count: num(i.count) ?? 0, avatar_url: avatar && avatar.startsWith('https://') ? avatar : null })
  }
  items.sort((a, b) => a.rank - b.rank)
  return { updated_at: strOrNull(data.updated_at), items }
}

function parseMode(v: unknown): CommandMode | null {
  if (!isObj(v)) return null
  const title = str(v.title)
  const usage = str(v.usage)
  const how = str(v.how)
  return title !== null && usage !== null && how !== null ? { title, usage, how } : null
}

function parseOption(v: unknown): CommandOption | null {
  if (!isObj(v)) return null
  const flag = strOrNull(v.flag)
  return flag ? { flag, description: strOrNull(v.description) } : null
}

function parseCommand(v: unknown): Command | null {
  if (!isObj(v)) return null
  const name = strOrNull(v.name)
  const category = strOrNull(v.category)
  if (!name || !category) return null
  const scope = strArr(v.scope).filter((s): s is 'private' | 'group' => s === 'private' || s === 'group')
  return {
    name,
    aliases: strArr(v.aliases),
    category,
    title: strOrNull(v.title),
    description: strOrNull(v.description),
    modes: Array.isArray(v.modes) ? v.modes.map(parseMode).filter((m): m is CommandMode => m !== null) : [],
    options: Array.isArray(v.options) ? v.options.map(parseOption).filter((o): o is CommandOption => o !== null) : [],
    examples: strArr(v.examples),
    limits: strArr(v.limits),
    platforms: strArr(v.platforms),
    scope: scope.length ? scope : ['private', 'group'],
    is_new: v.is_new === true,
    is_featured: v.is_featured === true,
  }
}

export function parseCommands(json: unknown): CommandsData {
  const data = unwrap(json)
  if (!isObj(data) || !Array.isArray(data.commands)) return shape('commands')
  const categories: CommandCategory[] = []
  if (Array.isArray(data.categories)) {
    for (const c of data.categories) {
      if (!isObj(c)) continue
      const id = strOrNull(c.id)
      const name = strOrNull(c.name)
      if (id && name) categories.push({ id, name, description: strOrNull(c.description) })
    }
  }
  return {
    updated_at: strOrNull(data.updated_at),
    categories,
    commands: data.commands.map(parseCommand).filter((c): c is Command => c !== null),
  }
}

export function parseSiteData(json: unknown): SiteData {
  if (!isObj(json)) return shape('site data root')
  const root = isObj(json.data) ? json.data : json
  if (!Array.isArray(root.testimonials)) return shape('site data testimonials')
  if (!isObj(root.traktir)) return shape('site data traktir')
  return {
    published_at: strOrNull(root.published_at),
    testimonials: parseTestimonials({ data: root.testimonials }),
    traktir: parseTraktir({ data: root.traktir }),
  }
}
