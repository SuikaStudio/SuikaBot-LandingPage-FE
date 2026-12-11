'use client'

import type { TrackEvent } from '@/lib/track'
import { NoBotDialog } from './NoBotDialog'
import { useChatOpener } from './useChatOpener'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'

type Props = {
  text: string
  label: string
  location: string
  event?: TrackEvent
  className?: string
}

export function OpenChatButton({ text, label, location, event, className }: Props) {
  const { onClick, pending, dialogOpen, dialogReason, closeDialog, triggerRef } = useChatOpener({ text, location, event })
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={onClick}
        aria-busy={pending}
        className={
          className ??
          'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-lime px-5 text-sm font-medium text-ink hover:brightness-95'
        }
      >
        <WhatsAppIcon />
        {label}
      </button>
      <NoBotDialog open={dialogOpen} reason={dialogReason} onClose={closeDialog} returnFocusRef={triggerRef} />
    </>
  )
}
