import { describe, expect, it } from 'vitest'
import { botState, maskPhone, pickOnlineBot, toWaNumber, waLink } from '@/lib/bots'
import type { Bot } from '@/lib/api/types'

const make = (over: Partial<Bot>): Bot => ({
  name: 'bot',
  status: true,
  reason: null,
  bot_id: '628111111111',
  created_at: '2024-01-01T00:00:00Z',
  ...over,
})

describe('pickOnlineBot', () => {
  it('memilih active bila online', () => {
    const active = make({ bot_id: '628999999999', created_at: '2025-01-01T00:00:00Z' })
    const list = [make({ bot_id: '628111111111' }), active]
    expect(pickOnlineBot(list, active)).toBe(active)
  })

  it('fallback ke bot online terlama tanpa Banned bila active offline', () => {
    const active = make({ status: false, bot_id: '628000000000' })
    const banned = make({ bot_id: '628222222222', reason: 'Banned', created_at: '2022-01-01T00:00:00Z' })
    const newer = make({ bot_id: '628333333333', created_at: '2024-06-01T00:00:00Z' })
    const older = make({ bot_id: '628444444444', created_at: '2023-01-01T00:00:00Z' })
    const offline = make({ bot_id: '628555555555', status: false, created_at: '2020-01-01T00:00:00Z' })
    expect(pickOnlineBot([newer, banned, offline, older], active)).toBe(older)
  })

  it('active online tapi Banned tidak dipilih', () => {
    const active = make({ bot_id: '628999999999', reason: 'Banned' })
    const ok = make({ bot_id: '628111111111', created_at: '2023-01-01T00:00:00Z' })
    expect(pickOnlineBot([active, ok], active)).toBe(ok)
    expect(pickOnlineBot([active], active)).toBeNull()
  })

  it('fallback saat active null', () => {
    const a = make({ bot_id: '628123456789' })
    expect(pickOnlineBot([a], null)).toBe(a)
  })

  it('mengembalikan null bila semua offline atau banned', () => {
    const list = [make({ status: false }), make({ reason: 'Banned by WA' })]
    expect(pickOnlineBot(list, null)).toBeNull()
    expect(pickOnlineBot([], null)).toBeNull()
  })
})

describe('toWaNumber', () => {
  it('mengambil digit saja', () => {
    expect(toWaNumber('628123456789@s.whatsapp.net')).toBe('628123456789')
    expect(toWaNumber('+62 812-3456-789')).toBe('628123456789')
  })

  it('menangani JID dengan sufiks perangkat', () => {
    expect(toWaNumber('628123456789:12@s.whatsapp.net')).toBe('628123456789')
    expect(maskPhone('628123456789:12@s.whatsapp.net')).toBe('62812****789')
    expect(waLink('628123456789:12@s.whatsapp.net')).toBe('https://wa.me/628123456789')
  })
})

describe('maskPhone', () => {
  it('menyamarkan nomor', () => {
    expect(maskPhone('628123456789')).toBe('62812****789')
    expect(maskPhone('628123456789@s.whatsapp.net')).toBe('62812****789')
  })
  it('input kurang dari 8 digit dikembalikan apa adanya', () => {
    expect(maskPhone('1234567')).toBe('1234567')
  })
})

describe('waLink', () => {
  it('membuat link dengan teks', () => {
    expect(waLink('628123456789', '.menu')).toBe('https://wa.me/628123456789?text=.menu')
  })
  it('tanpa teks tidak ada query', () => {
    expect(waLink('628123456789')).toBe('https://wa.me/628123456789')
  })
  it('meng-encode teks', () => {
    expect(waLink('+62 812-3456-789', '.feedback ')).toBe('https://wa.me/628123456789?text=.feedback%20')
  })
})

describe('botState', () => {
  it('online', () => {
    expect(botState(make({ status: true, reason: null }))).toBe('online')
  })
  it('banned walau status true', () => {
    expect(botState(make({ status: true, reason: 'Banned' }))).toBe('banned')
  })
  it('backup', () => {
    expect(botState(make({ status: true, reason: 'Backup' }))).toBe('backup')
  })
  it('offline', () => {
    expect(botState(make({ status: false, reason: 'maintenance' }))).toBe('offline')
  })
})
