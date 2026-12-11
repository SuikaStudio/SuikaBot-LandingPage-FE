// Events from buttons that open a chat with the bot.
export type ChatEvent = 'chat_cta_click' | 'status_chat_click' | 'command_try_click'
export type TrackEvent = ChatEvent | 'channel_click'

type Clarity = (...args: string[]) => void

export function track(event: TrackEvent, attrs: Record<string, string>): void {
  if (typeof window === 'undefined') return
  const clarity = (window as unknown as { clarity?: Clarity }).clarity
  if (typeof clarity !== 'function') return
  try {
    clarity('event', event)
    for (const [key, value] of Object.entries(attrs)) clarity('set', key, value)
  } catch {
    // Analytics must never break the page.
  }
}
