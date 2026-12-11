import Image from 'next/image'
import { logo } from '@/lib/brand'
import type { BotState } from '@/lib/bots'

const RING: Record<BotState, string> = {
  online: 'ring-green',
  backup: 'ring-yellow',
  offline: 'ring-line',
  banned: 'ring-red',
}

// The mascot doubles as the bot's profile photo: calm while the number works, startled and greyed out when it does not.
export function BotAvatar({ state, size = 'md' }: { state: BotState; size?: 'md' | 'lg' }) {
  const up = state === 'online' || state === 'backup'
  const img = up ? logo.logogramCalm : logo.logogram
  const box = size === 'lg' ? 'size-14' : 'size-11'
  return (
    <span className={`relative grid shrink-0 place-items-center rounded-full bg-surface-2 ring-2 ${RING[state]} ${box}`}>
      <Image
        src={img.src}
        width={img.width}
        height={img.height}
        alt=""
        className={`w-[72%] object-contain ${up ? '' : 'opacity-60 grayscale'}`}
      />
      {state === 'online' ? (
        <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 grid size-3.5 place-items-center rounded-full bg-surface">
          <span className="bot-pulse size-2.5 rounded-full bg-green" />
        </span>
      ) : null}
    </span>
  )
}
