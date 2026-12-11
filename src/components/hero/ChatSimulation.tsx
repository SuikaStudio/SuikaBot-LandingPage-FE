'use client'

import Image from 'next/image'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { logo } from '@/lib/brand'
import type { ChatStep } from './chatScript'

const TYPING_MS = 1200
const USER_MS = 1000
const RESTART_MS = 4000
const REDUCE_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeReduced(cb: () => void) {
  const mql = window.matchMedia(REDUCE_QUERY)
  mql.addEventListener('change', cb)
  return () => mql.removeEventListener('change', cb)
}
const getReduced = () => window.matchMedia(REDUCE_QUERY).matches
const getReducedServer = () => false

function Bubble({ step }: { step: ChatStep }) {
  const mine = step.from === 'user'
  return (
    <div
      data-testid="chat-message"
      className={`chat-bubble max-w-[80%] rounded-lg px-2.5 pb-1 pt-1.5 text-[13.5px] leading-snug shadow-[0_1px_0_rgba(0,0,0,0.06)] ${
        mine ? 'self-end rounded-tr-sm bg-[#d9fdd3]' : 'self-start rounded-tl-sm bg-white'
      }`}
    >
      {step.kind === 'media' && (
        <div className="mb-1 grid h-20 w-28 place-items-center rounded-md border border-dashed border-muted p-1 text-center font-mono text-[10px] text-muted">
          {step.mediaLabel}
        </div>
      )}
      {step.content && (
        <span className={`block whitespace-pre-wrap ${step.kind === 'text' ? '' : 'font-mono text-[12px]'}`}>
          {step.content}
        </span>
      )}
      <span className="mt-0.5 block text-right text-[10px] text-[#5f6358]">
        {step.time}
        {mine && <span className="text-[#2f7bbd]"> ✓✓</span>}
      </span>
    </div>
  )
}

function Typing() {
  return (
    <div
      data-testid="typing-indicator"
      className="chat-bubble flex gap-1 self-start rounded-lg rounded-tl-sm bg-white px-3 py-2.5"
    >
      <i className="chat-dot" />
      <i className="chat-dot" />
      <i className="chat-dot" />
    </div>
  )
}

export function ChatSimulation({ script, paused }: { script: ChatStep[]; paused: boolean }) {
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getReducedServer)
  const startTyping = script[1]?.from === 'bot'
  const [count, setCount] = useState(1)
  const [typing, setTyping] = useState(startTyping)

  useEffect(() => {
    if (reduced || paused) return
    let id: ReturnType<typeof setTimeout>
    if (count >= script.length) {
      id = setTimeout(() => {
        setCount(1)
        setTyping(script[1]?.from === 'bot')
      }, RESTART_MS)
    } else {
      id = setTimeout(
        () => {
          setCount(count + 1)
          setTyping(script[count + 1]?.from === 'bot')
        },
        typing ? TYPING_MS : USER_MS,
      )
    }
    return () => clearTimeout(id)
  }, [count, typing, paused, reduced, script])

  const shown = reduced ? script.length : Math.min(count, script.length)
  const showTyping = !reduced && typing && count < script.length

  return (
    <div className="mx-auto w-full max-w-[330px] rounded-[30px] bg-text p-2.5 shadow-[0_20px_40px_-24px_rgba(27,36,15,0.5)] md:mr-0">
      <p className="sr-only">
        Contoh percakapan: kirim p atau .menu ke SuikaBot untuk melihat daftar perintah.
      </p>
      <div
        data-testid="chat-animation"
        data-paused={paused}
        aria-hidden="true"
        className="chat-sim overflow-hidden rounded-[22px] bg-[#efe7dc]"
      >
        <div className="flex items-center gap-2.5 border-b border-[#e3e0d6] bg-[#f6f5f0] px-3 py-2.5">
          <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-lime">
            <Image src={logo.logogram.src} width={logo.logogram.width} height={logo.logogram.height} alt="" className="h-6 w-auto" />
          </span>
          <span>
            <b className="block text-sm font-medium">SuikaBot</b>
            <small className="text-[11px] text-green-text">online</small>
          </span>
        </div>
        <div className="flex h-[320px] flex-col justify-end gap-1.5 overflow-hidden p-3">
          {script.slice(0, shown).map((step, i) => (
            <Bubble key={i} step={step} />
          ))}
          {showTyping && <Typing />}
        </div>
      </div>
    </div>
  )
}
