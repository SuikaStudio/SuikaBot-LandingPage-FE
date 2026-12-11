'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { logo } from '@/lib/brand'
import type { ChatStep } from './chatScript'
import { noCopy, noCopyClass } from '@/lib/noCopy'
import { Phone3D } from './Phone3D'

const TYPING_MS = 1200
const USER_MS = 1000
// After the last step (the GIF) the next round starts in the same chat, so it reads as one endless conversation.
const ROUND_GAP_MS = 3200
// How long a new GIF shows its cover before it starts playing, as in WhatsApp.
const GIF_COVER_MS = 1300
// Messages kept in the DOM; older ones have already scrolled out of the phone screen.
const WINDOW = 12
const REDUCE_QUERY = '(prefers-reduced-motion: reduce)'

export const STICKER = { anim: '/chat/sticker-demo.webp', still: '/chat/sticker-demo-still.webp', width: 200, height: 202 }
export const CONVERT = { anim: '/chat/convert-sticker.webp', still: '/chat/convert-sticker-still.webp', width: 112, height: 112 }

// Each new round moves the clock on, so the timestamps keep going forward.
function shiftTime(time: string, minutes: number) {
  const [h, m] = time.split('.').map(Number)
  const total = (h * 60 + m + minutes) % (24 * 60)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}.${String(total % 60).padStart(2, '0')}`
}

function subscribeReduced(cb: () => void) {
  const mql = window.matchMedia(REDUCE_QUERY)
  mql.addEventListener('change', cb)
  return () => mql.removeEventListener('change', cb)
}
const getReduced = () => window.matchMedia(REDUCE_QUERY).matches
const getReducedServer = () => false

function Ticks() {
  return (
    <svg viewBox="0 0 16 11" className="ml-0.5 inline h-[9px] w-[13px] align-[-1px] text-wa-link" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 6l3 3 6-7.5M6.5 8.6L7 9l6-7.5" />
    </svg>
  )
}

function Time({ step }: { step: ChatStep }) {
  return (
    <span className="mt-0.5 block text-right text-[10px] text-wa-meta">
      {step.time}
      {step.from === 'user' && <Ticks />}
    </span>
  )
}

// A converted GIF arrives showing its cover with a GIF badge, then starts playing a moment later.
function Gif({ still }: { still: boolean }) {
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (still) return
    const id = setTimeout(() => setPlaying(true), GIF_COVER_MS)
    return () => clearTimeout(id)
  }, [still])
  const live = playing && !still
  return (
    <span className="relative block">
      <Image
        src={live ? CONVERT.anim : CONVERT.still}
        width={CONVERT.width}
        height={CONVERT.height}
        alt=""
        unoptimized
        className="block size-[150px] rounded-md bg-white object-contain"
      />
      {!live && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-11 place-items-center rounded-full bg-black/55 text-[12px] font-semibold text-white">GIF</span>
        </span>
      )}
    </span>
  )
}

// A downloaded video: a thumbnail with a play button and its length.
function Video() {
  return (
    <span className="relative grid h-[104px] w-[176px] place-items-center rounded-md bg-gradient-to-br from-[#3a4a2a] to-ink">
      <span className="grid size-10 place-items-center rounded-full bg-black/45">
        <svg viewBox="0 0 24 24" className="ml-0.5 size-5 text-white" fill="currentColor">
          <path d="M8 5.5v13l10.5-6.5z" />
        </svg>
      </span>
      <span className="absolute bottom-1.5 left-2 flex items-center gap-1 text-[10px] text-white">
        <svg viewBox="0 0 24 24" className="size-3" fill="currentColor">
          <path d="M3 6.5h12v11H3zM16 10l5-3v10l-5-3z" />
        </svg>
        0:15
      </span>
    </span>
  )
}

// Animated media switches to a single still frame while paused or under reduced motion,
// because an animated image cannot be paused with CSS.
function Media({ kind, still }: { kind: NonNullable<ChatStep['media']>; still: boolean }) {
  if (kind === 'gif') return <Gif still={still} />
  if (kind === 'video') return <Video />
  if (kind === 'user-sticker') {
    return (
      <Image
        src={still ? CONVERT.still : CONVERT.anim}
        width={CONVERT.width}
        height={CONVERT.height}
        alt=""
        unoptimized
        className="size-[104px] object-contain"
      />
    )
  }
  const src = still ? STICKER.still : STICKER.anim
  if (kind === 'sticker') {
    return (
      <Image src={src} width={STICKER.width} height={STICKER.height} alt="" unoptimized className="size-[124px] rounded-2xl object-cover" />
    )
  }
  return (
    <Image src={src} width={STICKER.width} height={STICKER.height} alt="" unoptimized className="block h-auto w-[176px] rounded-md" />
  )
}

function Bubble({ step, tail, still }: { step: ChatStep; tail: boolean; still: boolean }) {
  const mine = step.from === 'user'

  // Stickers float without a bubble, on the sender's side.
  if (step.media === 'sticker' || step.media === 'user-sticker') {
    return (
      <div
        data-testid="chat-message"
        data-media={step.media}
        className={`chat-bubble flex flex-col items-end ${mine ? 'self-end' : 'self-start'}`}
      >
        <Media kind={step.media} still={still} />
        <span className="mt-1 rounded-full bg-wa-in/90 px-1.5 text-[10px] text-wa-meta">
          {step.time}
          {mine && <Ticks />}
        </span>
      </div>
    )
  }

  return (
    <div
      data-testid="chat-message"
      data-media={step.media}
      className={`chat-bubble relative max-w-[82%] rounded-lg text-[13.5px] leading-snug shadow-[0_1px_0_rgba(0,0,0,0.08)] ${
        step.media ? 'p-1' : 'px-2.5 pb-1 pt-1.5'
      } ${mine ? 'self-end bg-wa-out' : 'self-start bg-wa-in'} ${
        tail ? (mine ? 'chat-tail-out rounded-tr-none' : 'chat-tail-in rounded-tl-none') : ''
      }`}
    >
      {step.quote && (
        <span className="mb-1 block rounded border-l-4 border-green-text bg-text/5 px-2 py-1 text-[12px]">
          <b className="block font-medium text-green-text">Kamu</b>
          {step.quote}
        </span>
      )}
      {step.media && <Media kind={step.media} still={still} />}
      {step.content && (
        <span
          className={`block whitespace-pre-wrap [overflow-wrap:anywhere] ${step.kind === 'text' ? '' : 'font-mono text-[12px]'} ${
            step.media ? 'px-1.5 pt-1' : ''
          }`}
        >
          {step.content}
        </span>
      )}
      <span className={step.media ? 'block px-1.5' : 'block'}>
        <Time step={step} />
      </span>
    </div>
  )
}

function Typing() {
  return (
    <div
      data-testid="typing-indicator"
      className="chat-bubble chat-tail-in relative flex gap-1 self-start rounded-lg rounded-tl-none bg-wa-in px-3 py-2.5"
    >
      <i className="chat-dot" />
      <i className="chat-dot" />
      <i className="chat-dot" />
    </div>
  )
}

const icon = 'size-[18px] text-text'

function StatusBar() {
  return (
    <div className="relative flex h-9 items-center justify-between bg-wa-head px-6 pt-1 text-[12px] font-medium">
      <span>20.16</span>
      <span className="absolute left-1/2 top-2 h-[22px] w-[76px] -translate-x-1/2 rounded-full bg-black" />
      <span className="flex items-center gap-1">
        <svg viewBox="0 0 17 11" className="h-[10px] w-[16px]" fill="currentColor">
          <rect x="0" y="7" width="3" height="4" rx="0.8" />
          <rect x="4.6" y="5" width="3" height="6" rx="0.8" />
          <rect x="9.2" y="2.6" width="3" height="8.4" rx="0.8" />
          <rect x="13.8" y="0" width="3" height="11" rx="0.8" />
        </svg>
        <svg viewBox="0 0 16 11" className="h-[10px] w-[15px]" fill="currentColor">
          <path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.1-1.2A10.2 10.2 0 0 0 8 .6 10.2 10.2 0 0 0 .9 3.5L2 4.7a8.6 8.6 0 0 1 6-2.4Zm0 3.3c1.4 0 2.6.5 3.6 1.4l1.1-1.2A7 7 0 0 0 8 3.9a7 7 0 0 0-4.7 1.9L4.4 7c1-.9 2.2-1.4 3.6-1.4ZM8 9.2l2.1-2.2A3 3 0 0 0 8 6.2 3 3 0 0 0 5.9 7L8 9.2Z" />
        </svg>
        <svg viewBox="0 0 26 12" className="h-[11px] w-[24px]" fill="none">
          <rect x="0.6" y="0.6" width="22" height="10.8" rx="3" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <rect x="2.2" y="2.2" width="15" height="7.6" rx="1.6" fill="currentColor" />
          <path d="M24.2 4v4" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  )
}

function ChatHeader() {
  return (
    <div className="flex items-center gap-2 border-b border-wa-line bg-wa-head py-2 pl-1.5 pr-3.5">
      <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-lime">
        <Image src={logo.logogram.src} width={logo.logogram.width} height={logo.logogram.height} alt="" className="h-7 w-auto" />
      </span>
      <span className="min-w-0 leading-tight">
        <b className="block text-[14px] font-medium">SuikaBot</b>
        <small className="text-[11px] text-green-text">online</small>
      </span>
      <span className="ml-auto flex items-center gap-4">
        <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <rect x="2.5" y="6" width="13" height="12" rx="2.5" />
          <path d="M15.5 10.5l5-3v9l-5-3" />
        </svg>
        <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M5 3.5h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 6.5 6.5l1.4-2.3 4.6 1.8V19a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3 5.7 2 2 0 0 1 5 3.5Z" />
        </svg>
      </span>
    </div>
  )
}

function InputBar() {
  return (
    <div className="flex items-center gap-1.5 px-2 pb-1 pt-1.5">
      <div className="flex h-9 flex-1 items-center gap-2 rounded-full bg-wa-in px-3 text-[13px] text-wa-meta">
        <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
        </svg>
        <span>Ketik pesan</span>
        <svg viewBox="0 0 24 24" className="ml-auto size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 11.5l-8 8a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6" />
        </svg>
        <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
          <circle cx="12" cy="13.5" r="3.2" />
        </svg>
      </div>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-wa-accent text-white">
        <svg viewBox="0 0 24 24" className="size-[17px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
        </svg>
      </span>
    </div>
  )
}

export function ChatSimulation({ script, paused }: { script: ChatStep[]; paused: boolean }) {
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getReducedServer)
  const len = script.length
  // n counts every message sent so far, across rounds; message k is script[k % len].
  const [n, setN] = useState(1)
  const [typing, setTyping] = useState(script[1 % len]?.from === 'bot')
  const still = reduced || paused

  useEffect(() => {
    if (reduced || paused) return
    const roundDone = n % len === 0
    const id = setTimeout(
      () => {
        setN(n + 1)
        setTyping(script[(n + 1) % len]?.from === 'bot')
      },
      roundDone ? ROUND_GAP_MS : typing ? TYPING_MS : USER_MS,
    )
    return () => clearTimeout(id)
  }, [n, typing, paused, reduced, script, len])

  // Warm the cache so images do not pop in empty when their message appears. The hero keeps the chat paused until
  // the page has loaded, so waiting for play keeps these downloads out of the first load.
  const warmed = useRef(false)
  useEffect(() => {
    if (reduced || paused || warmed.current) return
    const id = setTimeout(() => {
      warmed.current = true
      for (const src of [STICKER.anim, CONVERT.anim]) {
        const img = new window.Image()
        img.src = src
      }
    }, 1500)
    return () => clearTimeout(id)
  }, [reduced, paused])

  // Reduced motion: one static round. Otherwise the latest messages of the running conversation.
  const visible = reduced
    ? script.map((step, k) => ({ k, step }))
    : Array.from({ length: Math.min(n, WINDOW) }, (_, i) => {
        const k = n - Math.min(n, WINDOW) + i
        const round = Math.floor(k / len)
        const step = script[k % len]
        return { k, step: round > 0 ? { ...step, time: shiftTime(step.time, round * 5) } : step }
      })
  const showTyping = !reduced && typing && n % len !== 0

  return (
    <div {...noCopy} className={`relative mx-auto w-full max-w-[300px] md:max-w-[340px] wide:mr-0 wide:max-w-[300px] ${noCopyClass}`}>
      <p className="sr-only">
        Contoh percakapan: kirim p atau .menu ke SuikaBot untuk melihat daftar perintah.
      </p>
      <Phone3D paused={paused} reduced={reduced}>
        <span aria-hidden="true" className="absolute -left-[3px] top-[104px] h-7 w-[3px] rounded-l-sm bg-[#2b3520]" />
        <span aria-hidden="true" className="absolute -left-[3px] top-[146px] h-12 w-[3px] rounded-l-sm bg-[#2b3520]" />
        <span aria-hidden="true" className="absolute -right-[3px] top-[130px] h-16 w-[3px] rounded-r-sm bg-[#2b3520]" />
        <div className="rounded-[46px] bg-ink p-[9px] ring-1 ring-text/15 shadow-[0_24px_48px_-28px_rgba(27,36,15,0.55),inset_0_0_0_1.5px_rgba(255,255,255,0.1)]">
          <div
            data-testid="chat-animation"
            data-paused={paused}
            aria-hidden="true"
            className="chat-sim chat-wall overflow-hidden rounded-[37px]"
          >
            <StatusBar />
            <ChatHeader />
            <div className="flex h-[330px] flex-col justify-end gap-1.5 overflow-hidden px-3 pb-1 pt-3 md:h-[420px] wide:h-[360px]">
              {visible.map(({ k, step }, i) => (
                <Bubble key={k} step={step} still={still} tail={i === 0 || visible[i - 1].step.from !== step.from} />
              ))}
              {showTyping && <Typing />}
            </div>
            <InputBar />
            <div className="flex h-5 items-center justify-center">
              <span className="h-1 w-24 rounded-full bg-text/80" />
            </div>
          </div>
        </div>
      </Phone3D>
    </div>
  )
}
