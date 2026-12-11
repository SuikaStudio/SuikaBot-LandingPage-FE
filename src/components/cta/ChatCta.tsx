'use client'

import { NoBotDialog } from './NoBotDialog'
import { useChatOpener } from './useChatOpener'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'

export { resetBotCache } from './useChatOpener'

type Props = {
  location: 'hero' | 'navbar' | 'status' | '404' | 'howto'
  variant: 'primary' | 'pill'
}

const styles = {
  primary:
    'min-h-12 px-7 text-base bg-lime text-ink hover:brightness-95',
  pill: 'min-h-11 whitespace-nowrap px-4 sm:px-5 text-sm bg-lime text-ink hover:brightness-95',
} as const

export function ChatCta({ location, variant }: Props) {
  const { onClick, pending, dialogOpen, dialogReason, closeDialog, triggerRef } = useChatOpener({
    text: '.menu',
    location,
  })
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={onClick}
        aria-busy={pending}
        className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[filter] ${styles[variant]}`}
      >
        <WhatsAppIcon />
        Chat SuikaBot
      </button>
      <NoBotDialog open={dialogOpen} reason={dialogReason} onClose={closeDialog} returnFocusRef={triggerRef} />
    </>
  )
}
