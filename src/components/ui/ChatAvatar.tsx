import Image from 'next/image'
import { logo } from '@/lib/brand'

// Profile photos for the illustrated chats. The bot uses its mascot; people get WhatsApp's default silhouette
// in a tint, since the demos have no real photos to show.

export function BotChatAvatar({ className = 'size-8' }: { className?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-lime ${className}`}>
      <Image src={logo.logogramCalm.src} width={logo.logogramCalm.width} height={logo.logogramCalm.height} alt="" draggable={false} className="w-[74%] object-contain" />
    </span>
  )
}

export function PersonAvatar({ tint = '#6b7ccf', className = 'size-8' }: { tint?: string; className?: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-full ${className}`} style={{ background: tint }}>
      <svg viewBox="0 0 32 32" className="size-full" aria-hidden="true">
        <circle cx="16" cy="12.5" r="5.5" fill="#fff" fillOpacity="0.85" />
        <path d="M5.5 29c1.2-5.6 5.4-8.6 10.5-8.6s9.3 3 10.5 8.6z" fill="#fff" fillOpacity="0.85" />
      </svg>
    </span>
  )
}

export function GroupAvatar({ className = 'size-8' }: { className?: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-full bg-[#4f8a6b] ${className}`}>
      <svg viewBox="0 0 32 32" className="size-full" aria-hidden="true">
        <circle cx="11.5" cy="13" r="4" fill="#fff" fillOpacity="0.6" />
        <path d="M3.5 26c.8-4.2 3.9-6.4 8-6.4 1.4 0 2.7.3 3.8.8-1.9 1.4-3.2 3.3-3.7 5.6z" fill="#fff" fillOpacity="0.6" />
        <circle cx="19.5" cy="12" r="5" fill="#fff" fillOpacity="0.9" />
        <path d="M10.5 28c1-5 4.6-7.8 9-7.8s8 2.8 9 7.8z" fill="#fff" fillOpacity="0.9" />
      </svg>
    </span>
  )
}
