import type { Bot } from '@/lib/api/types'

export type BotState = 'online' | 'offline' | 'banned' | 'backup'

export function toWaNumber(botId: string): string {
  return botId.replace(/\D/g, '')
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

export function pickOnlineBot(list: Bot[], active: Bot | null): Bot | null {
  if (active && active.status) return active
  const candidates = list
    .filter((b) => b.status && !/banned/i.test(b.reason ?? ''))
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
  return candidates[0] ?? null
}
