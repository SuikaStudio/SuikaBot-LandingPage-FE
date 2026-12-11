'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { TRAKTIR_COMMAND } from '@/components/home/TraktirLeaderboard'
import { BotChatAvatar, GroupAvatar, PersonAvatar } from '@/components/ui/ChatAvatar'
import { BIG_QUERY, BigFit, FitBox, GROW_MAX_SCALE, GROW_QUERY, WIDE_QUERY } from '@/components/ui/FitBox'
import { Reveal } from '@/components/ui/Reveal'
import { ScrollHint } from '@/components/ui/ScrollHint'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'
import { noCopy, noCopyClass } from '@/lib/noCopy'

// Pinned scroll storytelling only when motion is allowed and the screen is tall enough
// to hold text and panel together; otherwise the slides render as a plain list.
const PIN_QUERY = '(prefers-reduced-motion: no-preference) and (min-height: 480px)'

type Slide = {
  id: string
  label: string
  title: string
  body: string
  commands: string[]
  Panel: () => React.ReactNode
}

function ChatCard({ title, subtitle, group = false, children }: { title: string; subtitle: string; group?: boolean; children: React.ReactNode }) {
  return (
    <div {...noCopy} aria-hidden="true" className={`${noCopyClass} mx-auto flex h-full w-full max-w-[400px] flex-col overflow-hidden rounded-3xl md:max-w-[480px] xl:max-w-[560px] wide:max-w-[400px] border border-text/20 bg-surface shadow-[0_20px_40px_-30px_rgba(27,36,15,0.5)] wide:mr-0`}>
      <div className="flex items-center gap-2.5 border-b border-wa-line bg-wa-head px-4 py-2.5">
        {group ? <GroupAvatar /> : <BotChatAvatar />}
        <span className="leading-tight">
          <b className="block text-[13.5px] font-medium">{title}</b>
          <small className="text-[11px] text-green-text">{subtitle}</small>
        </span>
      </div>
      <div className="showcase-chat chat-wall flex min-h-[200px] flex-1 flex-col justify-end gap-1.5 px-3.5 py-3 sm:min-h-[230px] md:min-h-[300px]">{children}</div>
    </div>
  )
}

// In a group, other people's messages carry the sender's photo beside the bubble, as WhatsApp shows them.
function Msg({
  mine,
  children,
  time,
  sender,
  avatar,
  pad = true,
}: {
  mine?: boolean
  children: React.ReactNode
  time: string
  sender?: string
  avatar?: React.ReactNode
  pad?: boolean
}) {
  if (avatar) {
    return (
      <div className="flex max-w-[90%] items-start gap-1.5 self-start">
        {avatar}
        <Msg time={time} sender={sender} pad={pad}>
          {children}
        </Msg>
      </div>
    )
  }
  return (
    <div
      className={`relative max-w-[85%] rounded-lg text-[13px] leading-snug shadow-[0_1px_0_rgba(0,0,0,0.08)] ${pad ? 'px-2.5 pb-1 pt-1.5' : 'p-1'} ${
        mine ? 'self-end bg-wa-out' : 'self-start bg-wa-in'
      }`}
    >
      {sender && <span className="block px-0.5 text-[11.5px] font-medium text-green-text">{sender}</span>}
      {children}
      <span className="block px-0.5 text-right text-[10px] text-wa-meta">{time}</span>
    </div>
  )
}

function StickerPanel() {
  return (
    <ChatCard title="SuikaBot" subtitle="online">
      <Msg mine time="19.02">gas nongkrong nanti malam</Msg>
      <Msg mine time="19.02">
        <span className="mb-1 block rounded border-l-4 border-green-text bg-text/5 px-2 py-1 text-[12px]">
          <b className="block font-medium text-wa-quote">Kamu</b>
          gas nongkrong nanti malam
        </span>
        <span className="font-mono text-[12px]">.s --brat</span>
      </Msg>
      <div className="self-start">
        <div className="grid size-[118px] content-start rounded-xl bg-white p-2.5 font-[Arial,sans-serif] text-[19px] leading-[1.05] text-black [@media(hover:hover)_and_(pointer:fine)]:blur-[0.4px]">
          gas nongkrong nanti malam
        </div>
      </div>
    </ChatCard>
  )
}

function DownloadPanel() {
  return (
    <ChatCard title="SuikaBot" subtitle="online">
      <Msg mine time="19.05">
        <span className="break-all font-mono text-[12px]">
          .dl <span className="text-wa-link">https://www.tiktok.com/@akun/video/…</span>
        </span>
      </Msg>
      <Msg time="19.05" pad={false}>
        <span className="grid h-[105px] w-[170px] place-items-center rounded-md sm:h-[150px] sm:w-[200px] bg-gradient-to-br from-[#3a4a2a] to-ink">
          <span className="grid size-11 place-items-center rounded-full bg-wa-in/90">
            <svg viewBox="0 0 24 24" className="ml-0.5 size-5 text-text" fill="currentColor">
              <path d="M7 4.5v15l12-7.5z" />
            </svg>
          </span>
        </span>
      </Msg>
    </ChatCard>
  )
}

const WAVE = [6, 10, 14, 9, 16, 12, 7, 13, 17, 10, 6, 12, 15, 8, 11, 6, 9, 13]

function GroupPanel() {
  return (
    <ChatCard group title="Grup nongkrong" subtitle="kamu, SuikaBot, dan teman-teman">
      <Msg time="21.10" sender="Teman" avatar={<PersonAvatar className="size-7" />}>ada lagu yang tadi ga?</Msg>
      <Msg mine time="21.11">
        <span className="break-all font-mono text-[12px]">
          .dl <span className="text-wa-link">https://youtu.be/…</span> --audio
        </span>
      </Msg>
      <Msg time="21.11" sender="SuikaBot" avatar={<BotChatAvatar className="size-7" />}>
        <span className="flex items-center gap-2 py-1 pr-1">
          <span className="grid size-8 place-items-center rounded-full bg-wa-accent text-white">
            <svg viewBox="0 0 24 24" className="ml-0.5 size-4" fill="currentColor">
              <path d="M7 4.5v15l12-7.5z" />
            </svg>
          </span>
          <span className="flex h-5 items-center gap-[2px]">
            {WAVE.map((h, i) => (
              <i key={i} className="w-[3px] rounded-full bg-wa-wave" style={{ height: h }} />
            ))}
          </span>
        </span>
      </Msg>
    </ChatCard>
  )
}

function TraktirPanel() {
  return (
    <ChatCard title="SuikaBot" subtitle="online">
      <Msg mine time="20.01">
        <span className="font-mono text-[12px]">{TRAKTIR_COMMAND}</span>
      </Msg>
      <Msg time="20.01">
        <span className="block rounded-md border border-line bg-surface-2 px-2.5 py-1.5">
          <b className="block text-[12.5px] font-medium">Traktir SuikaBot</b>
          <small className="text-[11px] text-muted">Link pembayaran Midtrans</small>
        </span>
      </Msg>
      <div className="self-stretch rounded-xl bg-wa-in p-2.5 shadow-[0_1px_0_rgba(0,0,0,0.08)]">
        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-green-text">Leaderboard Traktir</p>
        <ol className="space-y-1 text-[12px]">
          {[1, 2].map((n) => (
            <li key={n} className="flex items-center gap-2 px-1.5 py-0.5">
              <span className="w-4 font-mono text-muted">{n}</span>
              <span className="h-2 flex-1 rounded-full bg-line" />
            </li>
          ))}
          <li className="anim-pop flex items-center gap-2 rounded-md bg-lime/40 px-1.5 py-0.5 font-medium">
            <span className="w-4 font-mono">3</span>
            Kamu
          </li>
        </ol>
      </div>
    </ChatCard>
  )
}

function FeedbackPanel() {
  return (
    <ChatCard title="SuikaBot" subtitle="online">
      <Msg mine time="20.30">
        <span className="font-mono text-[12px]">.feedback</span> botnya membantu banget, semoga fiturnya makin lengkap
      </Msg>
      <div className="anim-pop self-stretch rounded-xl border border-line bg-surface p-3">
        <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.06em] text-green-text">Apa kata mereka</p>
        <p className="text-[12.5px] leading-snug">&ldquo;botnya membantu banget, semoga fiturnya makin lengkap&rdquo;</p>
        <p className="mt-1.5 flex items-center justify-between text-[11px] text-muted">
          <span>Kamu</span>
          <span className="rounded-full bg-surface-2 px-2 py-0.5">setelah ditinjau admin</span>
        </p>
      </div>
    </ChatCard>
  )
}

export const slides: Slide[] = [
  {
    id: 'stiker',
    label: 'Stiker',
    title: 'Bikin stiker dari gambar, video, atau teks',
    body: 'Kirim atau reply foto, video, atau GIF dengan .s. Reply pesan teks untuk jadi stiker teks, tambah --brat untuk gaya brat. Video maksimal 7 detik, file maksimal 5 MB.',
    commands: ['.sticker', '.s'],
    Panel: StickerPanel,
  },
  {
    id: 'unduh',
    label: 'Unduh',
    title: 'Unduh video dari 22 platform',
    body: 'Tempel link TikTok, Instagram, YouTube, X, dan 18 platform lainnya setelah .dl. Mau audionya saja? Tambah --audio. File maksimal 20 MB.',
    commands: ['.download', '.dl'],
    Panel: DownloadPanel,
  },
  {
    id: 'grup',
    label: 'Grup',
    title: 'Pakai bareng teman satu grup',
    body: 'Minta admin grup menambahkan nomor SuikaBot. Semua perintah yang sama bisa dipakai siapa saja di grup itu.',
    commands: ['.menu'],
    Panel: GroupPanel,
  },
  {
    id: 'traktir',
    label: 'Traktir',
    title: 'Traktir SuikaBot, namamu masuk leaderboard',
    body: `Ketik ${TRAKTIR_COMMAND}, SuikaBot mengirim link pembayaran Midtrans. Setelah pembayaran berhasil, namamu tampil di leaderboard Traktir.`,
    commands: [TRAKTIR_COMMAND],
    Panel: TraktirPanel,
  },
  {
    id: 'feedback',
    label: 'Feedback',
    title: 'Kirim saran atau laporan bug',
    body: 'Ketik .feedback lalu tulis pesanmu. Pesan dibaca admin, dan yang terpilih bisa tampil di bagian Apa kata mereka.',
    commands: ['.feedback'],
    Panel: FeedbackPanel,
  },
]

function SlideText({ s, i }: { s: Slide; i: number }) {
  return (
    <>
      <p className="mb-2 font-mono text-xs text-muted">
        {String(i + 1).padStart(2, '0')} · {s.label}
      </p>
      <h3 className="mb-3 text-2xl font-medium leading-tight tracking-tight sm:text-3xl wide:text-4xl">{s.title}</h3>
      <p className="max-w-[44ch] text-base leading-relaxed text-text sm:text-[17px]">{s.body}</p>
      <p className="mt-4 flex flex-wrap gap-2">
        {s.commands.map((c) => (
          <code key={c} className="rounded-full border border-line bg-surface-2 px-3 py-1 font-mono text-[13px]">
            {c}
          </code>
        ))}
      </p>
    </>
  )
}

const allCommandsLink = (
  <Link
    href="/commands"
    className="inline-flex min-h-11 items-center rounded-full border border-line px-5 font-medium text-green-text hover:bg-surface-2"
  >
    Lihat semua command
  </Link>
)

function Heading() {
  return (
    <h2 id="fitur-title" className="mb-5 font-mono text-xs uppercase tracking-[0.06em] text-green-text">
      Yang bisa SuikaBot lakukan
    </h2>
  )
}

function StackedShowcase() {
  return (
    <section id="fitur" aria-labelledby="fitur-title" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 wide:py-20">
      <Heading />
      <div className="space-y-14">
        {slides.map((s, i) => (
          <Reveal key={s.id}>
            <div data-testid="showcase-slide" className="grid items-center gap-6 wide:grid-cols-2 wide:gap-12">
              <div>
                <SlideText s={s} i={i} />
              </div>
              <s.Panel />
            </div>
          </Reveal>
        ))}
      </div>
      <div className="mt-10">{allCommandsLink}</div>
    </section>
  )
}

function PinnedShowcase() {
  const roomy = useMediaQuery(GROW_QUERY)
  const wide = useMediaQuery(WIDE_QUERY)
  const big = useMediaQuery(BIG_QUERY)
  // Single-column layout on a tablet-sized screen: let the cards grow into the spare height.
  // On big screens the whole section scales instead (BigFit), so the cards stay at their own size.
  const grow = roomy && !wide && !big
  const [active, setActive] = useState(0)
  const markers = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    markers.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  const goTo = (i: number) => markers.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <>
    <section
      id="fitur"
      aria-labelledby="fitur-title"
      className="relative"
      style={{ height: `${slides.length * 100}svh` }}
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0">
        {slides.map((s, i) => (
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
      <div className="showcase-pinned sticky top-16 flex h-[calc(100svh-4rem)] items-center overflow-hidden">
        <BigFit>
        {/* Phones: text keeps its height and the chat card takes what is left, scaled down rather than cut. */}
        <div className="mx-auto flex h-full w-full max-w-xl flex-col justify-center gap-4 px-4 py-4 sm:px-6 md:max-w-2xl md:gap-8 xl:max-w-3xl wide:grid wide:max-w-6xl wide:h-auto wide:grid-cols-2 wide:items-center wide:gap-12 wide:py-0">
          <div className="shrink-0">
            <Heading />
            <div className="grid">
              {slides.map((s, i) => (
                <div
                  key={s.id}
                  data-testid="showcase-slide"
                  data-active={i === active}
                  className={`col-start-1 row-start-1 transition duration-500 ease-out ${
                    i === active ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
                  }`}
                >
                  <SlideText s={s} i={i} />
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-1">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Slide ${i + 1}: ${s.label}`}
                  aria-current={i === active ? 'step' : undefined}
                  className="flex min-h-11 items-center px-1"
                >
                  <span
                    className={`block h-[3px] rounded-full transition-all duration-500 ${
                      i === active ? 'w-14 bg-text' : 'w-8 bg-text/25'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-auto hidden wide:inline-flex">{allCommandsLink}</span>
            </div>
            <ScrollHint step={active} last={active === slides.length - 1}>
              Scroll untuk fitur berikutnya
            </ScrollHint>
          </div>
          <FitBox className="flex-[0_1_auto]" maxScale={grow ? GROW_MAX_SCALE : 1}>
          <div className="grid">
            {slides.map((s, i) => (
              <div
                key={s.id}
                data-active={i === active}
                className={`col-start-1 row-start-1 transition duration-500 ease-out ${
                  i === active ? 'opacity-100' : 'translate-y-6 scale-[0.97] opacity-0'
                }`}
              >
                <s.Panel />
              </div>
            ))}
          </div>
          </FitBox>
        </div>
        </BigFit>
      </div>
    </section>
    <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 wide:hidden">{allCommandsLink}</div>
    </>
  )
}

export function Showcase() {
  const pinned = useMediaQuery(PIN_QUERY, true)
  return pinned ? <PinnedShowcase /> : <StackedShowcase />
}
