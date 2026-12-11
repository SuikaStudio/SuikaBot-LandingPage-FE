import { config } from '@/lib/config'
import { ApiError, fetchJson } from './http'
import {
  parseBots, parseCommands, parseIdentities, parseTestimonials, parseTraktir,
} from './parse'
import type { BotList, CommandsData, Identities, Testimonial, Traktir } from './types'

const emptyTraktir = (): Traktir => ({ updated_at: null, items: [] })

function requireApi(): string {
  const api = config.apiUrl
  if (!api) throw new ApiError('network', 'NEXT_PUBLIC_API_URL is not set')
  return api
}

// The literal NODE_ENV check lets the bundler drop these mock imports from production builds.
export async function getBots(): Promise<BotList> {
  if (process.env.NODE_ENV === 'development' && !config.apiUrl) {
    return parseBots((await import('@/mocks/bots.json')).default)
  }
  return parseBots(await fetchJson(`${requireApi()}/web/suika-bot-list`))
}

export async function getIdentities(): Promise<Identities> {
  if (process.env.NODE_ENV === 'development' && !config.apiUrl) {
    return parseIdentities((await import('@/mocks/identities.json')).default)
  }
  return parseIdentities(await fetchJson(`${requireApi()}/total-identities/wa`))
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (process.env.NODE_ENV === 'development') {
    const mock = async () => parseTestimonials((await import('@/mocks/testimonials.json')).default)
    if (!config.apiUrl) return mock()
    try {
      return parseTestimonials(await fetchJson(`${config.apiUrl}/web/testimonials`))
    } catch (e) {
      if (e instanceof ApiError && e.kind === 'not_found') return mock()
      throw e
    }
  }
  try {
    return parseTestimonials(await fetchJson(`${requireApi()}/web/testimonials`))
  } catch (e) {
    if (e instanceof ApiError && e.kind === 'not_found') return []
    throw e
  }
}

export async function getTraktir(limit = 10): Promise<Traktir> {
  if (process.env.NODE_ENV === 'development') {
    const mock = async () => parseTraktir((await import('@/mocks/traktir.json')).default)
    if (!config.apiUrl) return mock()
    try {
      return parseTraktir(await fetchJson(`${config.apiUrl}/web/traktir-leaderboard?limit=${limit}`))
    } catch (e) {
      if (e instanceof ApiError && e.kind === 'not_found') return mock()
      throw e
    }
  }
  try {
    return parseTraktir(await fetchJson(`${requireApi()}/web/traktir-leaderboard?limit=${limit}`))
  } catch (e) {
    if (e instanceof ApiError && e.kind === 'not_found') return emptyTraktir()
    throw e
  }
}

export async function getCommands(): Promise<CommandsData> {
  return parseCommands(await fetchJson(`${requireApi()}/web/commands`))
}
