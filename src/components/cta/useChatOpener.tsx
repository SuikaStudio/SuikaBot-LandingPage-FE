'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { getBots } from '@/lib/api/client'
import type { BotList } from '@/lib/api/types'
import type { NoBotReason } from './NoBotDialog'
import { FIXED_BOT_ID, pickOnlineBot, waLink } from '@/lib/bots'
import { config } from '@/lib/config'
import { track, type ChatEvent } from '@/lib/track'

const WAIT_MS = 3000

let botsPromise: Promise<BotList> | null = null

// One shared request per page. A failed request clears the cache so a later click can retry.
function loadBots(): Promise<BotList> {
  if (!botsPromise) {
    const p = getBots()
    botsPromise = p
    p.catch(() => {
      if (botsPromise === p) botsPromise = null
    })
  }
  return botsPromise
}

export function resetBotCache(): void {
  botsPromise = null
}

type Outcome = { kind: 'data'; data: BotList } | { kind: 'error' }

function loadWithCap(): Promise<Outcome> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ kind: 'error' }), WAIT_MS)
    loadBots().then(
      (data) => {
        clearTimeout(timer)
        resolve({ kind: 'data', data })
      },
      () => {
        clearTimeout(timer)
        resolve({ kind: 'error' })
      },
    )
  })
}

export function useChatOpener(opts: {
  text: string
  location: string
  event?: ChatEvent
}) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogReason, setDialogReason] = useState<NoBotReason>('no_bot')
  const [pending, setPending] = useState(false)
  const busy = useRef(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { text, location, event = 'chat_cta_click' } = opts

  useEffect(() => {
    if (config.apiUrl) void loadBots().catch(() => {})
  }, [])

  const onClick = useCallback(async () => {
    if (!config.apiUrl) {
      window.open(waLink(FIXED_BOT_ID, text), '_blank', 'noopener')
      track(event, { location, result: 'opened' })
      return
    }
    if (busy.current) return
    busy.current = true
    setPending(true)
    try {
      const out = await loadWithCap()
      if (out.kind === 'error') {
        track(event, { location, result: 'error' })
        setDialogReason('error')
        setDialogOpen(true)
        return
      }
      const bot = pickOnlineBot(out.data.list, out.data.active)
      if (!bot) {
        track(event, { location, result: 'no_bot' })
        setDialogReason('no_bot')
        setDialogOpen(true)
        return
      }
      window.open(waLink(bot.bot_id, text), '_blank', 'noopener')
      track(event, { location, result: 'opened' })
    } finally {
      busy.current = false
      setPending(false)
    }
  }, [text, location, event])

  const closeDialog = useCallback(() => {
    setDialogOpen(false)
  }, [])

  return { onClick, pending, dialogOpen, dialogReason, closeDialog, triggerRef }
}
