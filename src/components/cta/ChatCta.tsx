'use client'

import { NoBotDialog } from './NoBotDialog'
import { useChatOpener } from './useChatOpener'

export { resetBotCache } from './useChatOpener'

type Props = {
  location: 'hero' | 'navbar' | 'status' | '404'
  variant: 'primary' | 'pill'
}

const styles = {
  primary:
    'min-h-12 px-7 text-base bg-lime text-text hover:brightness-95',
  pill: 'min-h-11 px-5 text-sm bg-lime text-text hover:brightness-95',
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
        className={`inline-flex items-center justify-center rounded-full font-medium transition-[filter] ${styles[variant]}`}
      >
        Chat SuikaBot
      </button>
      <NoBotDialog open={dialogOpen} reason={dialogReason} onClose={closeDialog} returnFocusRef={triggerRef} />
    </>
  )
}
