'use client'

import Image from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'
import { ChatCta } from '@/components/cta/ChatCta'
import { menuText } from '@/components/hero/chatScript'
import { BIG_QUERY, BigFit, FitBox, GROW_MAX_SCALE, GROW_QUERY, WIDE_QUERY } from '@/components/ui/FitBox'
import { Reveal } from '@/components/ui/Reveal'
import { ScrollHint } from '@/components/ui/ScrollHint'
import { BotChatAvatar, PersonAvatar } from '@/components/ui/ChatAvatar'
import { logo } from '@/lib/brand'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'
import { links } from '@/lib/links'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'
import { noCopy, noCopyClass } from '@/lib/noCopy'

type Step = { id: string; tab: string; title: string; body: string; Demo: (p: { still: boolean }) => React.ReactNode; Action?: () => React.ReactNode }

function Bubble({ mine, children, time }: { mine?: boolean; children: React.ReactNode; time: string }) {
  return (
    <div className={`max-w-[85%] rounded-lg px-2.5 pb-1 pt-1.5 text-[13px] leading-snug shadow-[0_1px_0_rgba(0,0,0,0.08)] ${mine ? 'self-end bg-wa-out' : 'self-start bg-wa-in'}`}>
      {children}
      <span className="block text-right text-[10px] text-wa-meta">{time}</span>
    </div>
  )
}

function Chat({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden="true" className="howto-chat chat-wall flex flex-col justify-end gap-1.5 overflow-hidden px-3 py-3">
      {children}
    </div>
  )
}

// The sticker SuikaBot makes from a replied message: the sender's photo, name and text, drawn the way quote stickers look.
const FRIEND_TINT = '#5b4bb7'

function QuoteSticker() {
  return (
    <div className="flex items-start gap-1 drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)]">
      <PersonAvatar tint={FRIEND_TINT} className="size-6" />
      <span className="rounded-xl bg-[#0b141a] px-2 pb-1 pt-1 text-[11px] leading-snug text-[#e9edef]">
        <b className="block text-[10px] font-medium text-[#b9a7ff]">Suikahabat</b>
        mabar jam 8 ya
        <span className="block text-right text-[9px] text-[#8696a0]">20.16</span>
      </span>
    </div>
  )
}

export const steps: Step[] = [
  {
    id: 'ping',
    tab: 'Ping',
    title: 'Ping dan simpan nomornya',
    body: 'Kirim p atau hi ke SuikaBot, lalu simpan nomornya di kontak supaya gampang dicari lagi.',
    Demo: () => (
      <Chat>
        <Bubble mine time="20.14">p</Bubble>
        <Bubble time="20.14">Kamu nyari aku 😨 Kalo mau buat stiker cek perintahnya di .menu ya 😁</Bubble>
      </Chat>
    ),
    Action: () => <ChatCta location="howto" variant="pill" />,
  },
  {
    id: 'menu',
    tab: 'Menu',
    title: 'Ketik .menu untuk lihat fitur',
    body: 'Daftar perintah SuikaBot muncul lengkap, dari stiker sampai downloader.',
    Demo: () => (
      <Chat>
        <Bubble mine time="20.15">
          <span className="font-mono text-[12px]">.menu</span>
        </Bubble>
        <Bubble time="20.15">
          <span className="block whitespace-pre-wrap font-mono text-[11px] leading-[1.35]">{menuText}</span>
        </Bubble>
      </Chat>
    ),
  },
  {
    id: 'stiker',
    tab: 'Stiker',
    title: 'Bikin stiker dari chat',
    body: 'Balas pesan teks siapa pun dengan .s, SuikaBot mengubahnya jadi stiker lengkap dengan nama dan foto profil pengirimnya.',
    Demo: () => (
      // A group chat: someone's message, our reply to it with .s, then the quote sticker SuikaBot sends back.
      <Chat>
        <div className="flex max-w-[90%] items-start gap-1.5 self-start">
          <PersonAvatar tint={FRIEND_TINT} className="size-6" />
          <div className="rounded-lg bg-wa-in px-2.5 pb-1 pt-1.5 text-[13px] leading-snug shadow-[0_1px_0_rgba(0,0,0,0.08)]">
            <b className="block text-[11px] font-medium text-green-text">Suikahabat</b>
            <span className="flex items-end gap-2">
              mabar jam 8 ya
              <span className="text-[10px] text-wa-meta">20.16</span>
            </span>
          </div>
        </div>
        <div className="max-w-[85%] self-end rounded-lg bg-wa-out px-1.5 pb-1 pt-1.5 text-[13px] leading-snug shadow-[0_1px_0_rgba(0,0,0,0.08)]">
          <span className="block truncate rounded border-l-4 border-green-text bg-text/5 px-2 py-0.5 text-[11px]">
            <b className="block font-medium text-wa-quote">Suikahabat</b>
            mabar jam 8 ya
          </span>
          <span className="block px-1 pt-1 font-mono text-[12px]">.s</span>
          <span className="block px-1 text-right text-[10px] text-wa-meta">20.16</span>
        </div>
        <div className="flex items-start gap-1.5 self-start">
          <BotChatAvatar className="size-6" />
          <div className="rounded-lg bg-wa-in px-2 pb-1 pt-1.5 shadow-[0_1px_0_rgba(0,0,0,0.08)]">
            <b className="block px-0.5 pb-1 text-[11px] font-medium text-green-text">SuikaBot</b>
            <span className="flex items-end gap-2">
              <QuoteSticker />
              <span className="text-[10px] text-wa-meta">20.16</span>
            </span>
          </div>
        </div>
      </Chat>
    ),
  },
  {
    id: 'channel',
    tab: 'Channel',
    title: 'Gabung Channel WhatsApp SuikaBot',
    body: 'Nomor SuikaBot bisa berganti kalau kena blokir. Nomor baru dan kabar terbaru diumumkan di Channel, jadi kamu tidak ketinggalan.',
    Demo: () => (
      // A channel post as members see it: an update announcement from SuikaBot.
      <div aria-hidden="true" className="howto-chat chat-wall flex flex-col justify-end gap-1.5 overflow-hidden px-3 py-3">
        <div className="flex items-center gap-2 self-center rounded-full bg-wa-in px-2.5 py-1 shadow-[0_1px_0_rgba(0,0,0,0.08)]">
          <span className="grid size-5 place-items-center overflow-hidden rounded-full bg-lime">
            <Image src={logo.logogramCalm.src} width={logo.logogramCalm.width} height={logo.logogramCalm.height} alt="" className="h-4 w-auto object-contain" />
          </span>
          <span className="text-[11px] font-medium">SuikaBot · Channel</span>
        </div>
        <div className="max-w-[92%] self-start rounded-lg bg-wa-in px-2.5 pb-1 pt-1.5 text-[12.5px] leading-snug shadow-[0_1px_0_rgba(0,0,0,0.08)]">
          <b className="block font-medium">📢 Update SuikaBot</b>
          Ada perintah baru di .menu, cek sekarang ya. Kalau nomor bot berganti, nomor barunya diumumkan di sini.
          <span className="block text-right text-[10px] text-wa-meta">09.00</span>
        </div>
        <div className="-mt-2.5 ml-2 flex gap-1 self-start">
          {['🔥', '🙏', '😍'].map((e) => (
            <span key={e} className="rounded-full border border-wa-line bg-wa-in px-1.5 text-[11px] leading-5">
              {e}
            </span>
          ))}
        </div>
      </div>
    ),
    Action: () => (
      <a
        href={links.channel}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-lime px-5 text-sm font-medium text-ink hover:brightness-95"
      >
        <WhatsAppIcon />
        Gabung Channel
      </a>
    ),
  },
]

// Cards behind the front one sit up and to the right, like a stack seen from the front.
// The offsets live in CSS variables so the shuffle keyframes can land on the same spot.
function stackVars(depth: number): React.CSSProperties {
  return {
    '--tx': `${depth * 16}px`,
    '--ty': `${-depth * 16}px`,
    '--sc': `${1 - depth * 0.05}`,
    zIndex: steps.length - depth,
    opacity: depth > 2 ? 0 : 1,
  } as React.CSSProperties
}

// Pinned scroll stack only when motion is allowed and the screen can hold the card and its copy.
const PIN_QUERY = '(prefers-reduced-motion: no-preference) and (min-height: 480px)'

type Turn = { active: number; prev: number }

function useTurn() {
  const [turn, setTurn] = useState<Turn>({ active: 0, prev: 0 })
  const go = (i: number) => setTurn((t) => (t.active === i ? t : { active: i, prev: t.active }))
  return [turn, go] as const
}

function Cards({ turn, still, onPick }: { turn: Turn; still: boolean; onPick: (i: number) => void }) {
  const n = steps.length
  const forward = turn.active > turn.prev
  return (
    <div {...noCopy} className={`howto-deck grid pr-8 pt-8 ${noCopyClass}`}>
      {steps.map((s, i) => {
        const depth = (i - turn.active + n) % n
        const on = depth === 0
        // Forward: the old front card drops down and slides to the back. Backward: the new front card comes up from below.
        const shuffle = still || turn.active === turn.prev ? undefined : forward && i === turn.prev ? 'out' : !forward && on ? 'in' : undefined
        return (
          <div
            key={s.id}
            // Decorative and holds no controls; the step buttons below give keyboard access to the same choice.
            aria-hidden="true"
            onClick={() => onPick(i)}
            data-testid="howto-card"
            data-active={on}
            data-shuffle={shuffle}
            style={stackVars(depth)}
            className={`howto-card col-start-1 row-start-1 origin-top-right overflow-hidden rounded-2xl border shadow-[0_24px_48px_-28px_rgba(0,0,0,0.6)] ${
              still ? '' : 'transition-[transform,opacity,translate] duration-500 ease-out'
            } ${on ? 'border-text/25 bg-surface' : 'cursor-pointer border-text/15 bg-surface-2'}`}
          >
            <p className="border-b border-text/10 px-4 py-2.5 font-mono text-xs text-muted">
              Langkah {i + 1} · {s.tab}
            </p>
            <s.Demo still={still} />
          </div>
        )
      })}
    </div>
  )
}

// With stack, every step's copy sits in the same grid cell so the block keeps the height of the longest one and
// nothing around it moves when the step changes. Without it (single-column pinned layout) only the active copy
// takes space, so steps with short copy leave more height for the cards.
function StepCopy({ active, stack }: { active: number; stack: boolean }) {
  return (
    <div className="grid">
      {steps.map((s, i) => {
        const on = i === active
        if (!stack && !on) return null
        return (
          <div
            key={`${s.id}-${on}`}
            aria-hidden={on ? undefined : true}
            className={`col-start-1 row-start-1 ${on ? 'howto-wobble' : 'invisible'}`}
          >
            <p className="howto-steplabel mb-1 font-mono text-xs text-muted wide:hidden">Langkah {i + 1}</p>
            <h3 className="howto-steptitle mb-2 text-xl font-medium tracking-tight wide:text-2xl">{s.title}</h3>
            <p className="howto-stepbody text-[15px] leading-relaxed text-muted">{s.body}</p>
            {s.Action && <div className="howto-action mt-4">{<s.Action />}</div>}
          </div>
        )
      })}
    </div>
  )
}

function Stage({ turn, still, onPick, fit = false }: { turn: Turn; still: boolean; onPick: (i: number) => void; fit?: boolean }) {
  const roomy = useMediaQuery(GROW_QUERY)
  const wide = useMediaQuery(WIDE_QUERY)
  const big = useMediaQuery(BIG_QUERY)
  // Single-column layout on a tablet-sized screen: let the cards grow into the spare height.
  // On big screens the whole section scales instead (BigFit), so the cards stay at their own size.
  const grow = roomy && !wide && !big
  const cards = <Cards turn={turn} still={still} onPick={onPick} />
  return (
    <div
      className={`items-center gap-6 wide:grid wide:grid-cols-[1fr_minmax(0,380px)_1fr] wide:gap-10 ${
        fit ? 'flex min-h-0 flex-[0_1_auto] flex-col gap-3' : 'grid'
      }`}
    >
      <div aria-hidden="true" className="hidden text-right wide:block">
        <p className="text-sm text-muted">Langkah</p>
        <p key={turn.active} className="howto-wobble text-6xl font-medium tracking-tight">
          {String(turn.active + 1).padStart(2, '0')}
        </p>
      </div>
      {fit ? (
        // Phones: the card stack gives up height (by scaling) before the step copy or the step buttons do.
        <FitBox
          className={`mx-auto w-full max-w-[340px] md:max-w-[420px] xl:max-w-[480px] wide:max-w-none flex-[0_1_auto]`}
          maxScale={grow ? GROW_MAX_SCALE * 1.2 : 1}
          animate
        >
          {cards}
        </FitBox>
      ) : (
        <div className="mx-auto w-full max-w-[340px] wide:max-w-none">{cards}</div>
      )}
      <div className="mx-auto w-full max-w-[340px] shrink-0 md:max-w-[420px] xl:max-w-[480px] wide:mx-0 wide:max-w-[300px]">
        <StepCopy active={turn.active} stack={!fit || wide} />
      </div>
    </div>
  )
}

const pill = (on: boolean) =>
  `howto-pill min-h-11 rounded-full px-3.5 text-sm sm:px-5 ${on ? 'bg-text font-medium text-surface' : 'text-text hover:bg-surface-2'}`

function Heading({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <p className="howto-eyebrow mb-2 text-center font-mono text-xs uppercase tracking-[0.06em] text-green-text">Cara pakai</p>
      <h2
        id="cara-pakai-title"
        className={`text-center font-medium tracking-tight ${compact ? 'mb-4 text-3xl wide:mb-6 wide:text-4xl' : 'mb-10 text-3xl sm:text-4xl wide:text-5xl'}`}
      >
        Mulai dalam 4 langkah
      </h2>
    </>
  )
}

function TabbedHowTo({ still }: { still: boolean }) {
  const [turn, go] = useTurn()
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const base = useId()
  const n = steps.length

  const select = (i: number, focus = false) => {
    const next = (i + n) % n
    go(next)
    if (focus) tabs.current[next]?.focus()
  }

  const onKey = (e: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: turn.active + 1, ArrowLeft: turn.active - 1, Home: 0, End: n - 1 }
    if (e.key in keys) {
      e.preventDefault()
      select(keys[e.key], true)
    }
  }

  return (
    <section id="cara-pakai" aria-labelledby="cara-pakai-title" className="mx-auto max-w-6xl overflow-x-clip px-4 py-14 sm:px-6 wide:py-20">
      <Reveal>
        <Heading />
        <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${turn.active}`}>
          <Stage turn={turn} still={still} onPick={select} />
        </div>
        <div className="mt-8 flex justify-center">
          <div role="tablist" aria-label="Langkah cara pakai" onKeyDown={onKey} className="inline-flex rounded-full border border-line bg-surface p-1">
            {steps.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                id={`${base}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === turn.active}
                aria-controls={`${base}-panel`}
                tabIndex={i === turn.active ? 0 : -1}
                onClick={() => select(i)}
                className={pill(i === turn.active)}
              >
                {s.tab}
              </button>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

function PinnedHowTo() {
  const [turn, go] = useTurn()
  const markers = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) go(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    markers.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
    // go only wraps a state setter, so it never needs to re-subscribe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section id="cara-pakai" aria-labelledby="cara-pakai-title" className="relative" style={{ height: `${steps.length * 100}svh` }}>
      <div aria-hidden="true" className="absolute inset-x-0 top-0">
        {steps.map((s, i) => (
          <div
            key={s.id}
            data-index={i}
            ref={(el) => {
              markers.current[i] = el
            }}
            className="h-svh"
          />
        ))}
      </div>
      <div className="howto-pinned sticky top-16 flex h-[calc(100svh-4rem)] items-center overflow-x-clip">
        <BigFit>
        <div className="mx-auto flex h-full w-full max-w-6xl flex-col justify-center px-4 py-4 sm:px-6 md:max-w-2xl wide:max-w-6xl wide:block wide:h-auto wide:py-0">
          <Heading compact />
          <Stage fit turn={turn} still={false} onPick={(i) => markers.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
          <div className="howto-nav mt-6 flex shrink-0 justify-center">
            <div className="inline-flex rounded-full border border-line bg-surface p-1">
              {steps.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Langkah ${i + 1}: ${s.tab}`}
                  aria-current={i === turn.active ? 'step' : undefined}
                  onClick={() => markers.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  className={pill(i === turn.active)}
                >
                  {s.tab}
                </button>
              ))}
            </div>
          </div>
          <ScrollHint step={turn.active} last={turn.active === steps.length - 1} className="mt-2 shrink-0 justify-center">
            Scroll untuk langkah berikutnya
          </ScrollHint>
        </div>
        </BigFit>
      </div>
    </section>
  )
}

export function HowTo() {
  const pinned = useMediaQuery(PIN_QUERY, true)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  return pinned ? <PinnedHowTo /> : <TabbedHowTo still={reduced} />
}
