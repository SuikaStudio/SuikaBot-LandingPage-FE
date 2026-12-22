import type { Bot, BotList } from '@/lib/api/types'

export type BotState = 'online' | 'offline' | 'banned' | 'backup'

// The one active bot. Used for chat buttons and bot lists while there is no API to report live status.
export const FIXED_BOT_ID = '6285117846646'

export function fixedBots(): BotList {
  const bot: Bot = { name: 'SuikaBot-1', status: true, reason: null, bot_id: FIXED_BOT_ID, created_at: '2026-01-01T00:00:00Z' }
  return { list: [bot], active: bot, version: null }
}

export function toWaNumber(botId: string): string {
  return botId.split(/[:@]/)[0].replace(/\D/g, '')
}

export function maskPhone(botId: string): string {
  const digits = toWaNumber(botId)
  if (digits.length < 8) return botId
  return `${digits.slice(0, 5)}****${digits.slice(-3)}`
}

export function waLink(botId: string, text?: string): string {
  const base = `https://wa.me/${toWaNumber(botId)}`
  return text ? `${base}?text=${encodeURIComponent(text)}` : base
}

export function botState(bot: Bot): BotState {
  const reason = bot.reason ?? ''
  if (/banned/i.test(reason)) return 'banned'
  if (/backup/i.test(reason)) return 'backup'
  return bot.status ? 'online' : 'offline'
}

function isUsable(b: Bot): boolean {
  return b.status && !/banned/i.test(b.reason ?? '')
}

export function pickOnlineBot(list: Bot[], active: Bot | null): Bot | null {
  if (active && isUsable(active)) return active
  const candidates = list
    .filter(isUsable)
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
  return candidates[0] ?? null
}
