import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { config } from '@/lib/config'

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

// The images are drawn at build time. The renderer reads neither woff2 nor webp, so it takes the static Geist TTFs
// from the geist package and PNG copies of the dark logo and the mascot kept in src/assets/og.
const C = {
  bg: '#10150b',
  text: '#eef0e4',
  muted: '#a9ae9b',
  greenText: '#b8d672',
  lime: '#a7c957',
  mark: 'rgba(167, 201, 87, 0.38)',
  waBg: '#0b141a',
  waHead: '#1f2c33',
  waIn: '#202c33',
  waOut: '#005c4b',
  waMeta: '#8fa3ad',
  waAccent: '#00a884',
}

export type OgLine = { text: string; mark?: boolean }
export type OgContent = {
  eyebrow: string
  lines: OgLine[]
  sub: string
  // The home page shows the hero's phone chat; the inner pages show the mascot.
  visual: 'phone' | 'mascot'
}

const root = process.cwd()
const fontDir = path.join(root, 'node_modules', 'geist', 'dist', 'fonts')

async function dataUri(file: string): Promise<string> {
  const buf = await readFile(path.join(root, 'src', 'assets', 'og', file))
  return `data:image/png;base64,${buf.toString('base64')}`
}

async function fonts() {
  const [regular, medium, mono] = await Promise.all([
    readFile(path.join(fontDir, 'geist-sans', 'Geist-Regular.ttf')),
    readFile(path.join(fontDir, 'geist-sans', 'Geist-Medium.ttf')),
    readFile(path.join(fontDir, 'geist-mono', 'GeistMono-Regular.ttf')),
  ])
  return [
    { name: 'Geist', data: regular, weight: 400 as const, style: 'normal' as const },
    { name: 'Geist', data: medium, weight: 500 as const, style: 'normal' as const },
    { name: 'Geist Mono', data: mono, weight: 400 as const, style: 'normal' as const },
  ]
}

// The hero's aura: soft lime, green and salmon light drifting in from the right over the dark ground.
const aura = [
  'radial-gradient(38% 30% at 74% 32%, rgba(167, 201, 87, 0.26), transparent)',
  'radial-gradient(34% 26% at 86% 70%, rgba(106, 153, 78, 0.24), transparent)',
  'radial-gradient(14% 12% at 93% 22%, rgba(244, 151, 142, 0.16), transparent)',
].join(', ')

function Bubble({ out, children, time }: { out?: boolean; children: React.ReactNode; time: string }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignSelf: out ? 'flex-end' : 'flex-start',
        background: out ? C.waOut : C.waIn,
        borderRadius: 14,
        padding: '10px 14px 8px',
        maxWidth: 262,
        color: C.text,
      }}
    >
      {children}
      <div style={{ display: 'flex', alignSelf: 'flex-end', marginTop: 4, fontSize: 13, color: C.waMeta }}>{time}</div>
    </div>
  )
}

function Phone({ mascot }: { mascot: string }) {
  const mono = { fontFamily: 'Geist Mono', fontSize: 16, lineHeight: 1.45 }
  const menu = ['╭─ STICKER', '│ .sticker', '│ .brat', '╰─', '╭─ DOWNLOAD', '│ .download', '╰─']
  return (
    <div
      style={{
        position: 'absolute',
        right: 70,
        top: 64,
        width: 340,
        height: 640,
        display: 'flex',
        borderRadius: 52,
        border: '10px solid #1b2311',
        background: C.waBg,
        boxShadow: '0 40px 80px rgba(0, 0, 0, 0.55)',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: C.waHead, padding: '30px 18px 14px' }}>
        <div
          style={{
            display: 'flex',
            width: 44,
            height: 44,
            borderRadius: 22,
            background: C.lime,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mascot} alt="" width={36} height={40} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 20, fontWeight: 500, color: C.text }}>SuikaBot</div>
          <div style={{ fontSize: 14, color: C.waAccent }}>online</div>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '18px 16px' }}>
        <Bubble out time="20.15">
          <div style={{ ...mono, display: 'flex' }}>.menu</div>
        </Bubble>
        <Bubble time="20.15">
          <div style={{ display: 'flex', fontSize: 16, fontWeight: 500, color: C.greenText, marginBottom: 6 }}>SuikaBot</div>
          {menu.map((line, i) => (
            <div key={i} style={{ ...mono, display: 'flex', color: C.text }}>
              {line}
            </div>
          ))}
        </Bubble>
      </div>
    </div>
  )
}

function Mascot({ mascot }: { mascot: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        right: 50,
        top: 75,
        width: 480,
        height: 480,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(167, 201, 87, 0.28) 0%, rgba(167, 201, 87, 0.1) 35%, transparent 65%)',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={mascot} alt="" width={256} height={284} />
    </div>
  )
}

export async function renderOg(content: OgContent): Promise<ImageResponse> {
  const [logo, mascot, fontList] = await Promise.all([dataUri('logo-dark.png'), dataUri('mascot.png'), fonts()])
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: C.bg,
          backgroundImage: aura,
          fontFamily: 'Geist',
          color: C.text,
        }}
      >
        {content.visual === 'phone' ? <Phone mascot={mascot} /> : <Mascot mascot={mascot} />}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: 720,
            height: '100%',
            padding: '64px 0 60px 72px',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="SuikaBot" width={230} height={54} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                fontFamily: 'Geist Mono',
                fontSize: 20,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                color: C.greenText,
                marginBottom: 20,
              }}
            >
              {content.eyebrow}
            </div>
            {content.lines.map((line, i) => (
              <div key={i} style={{ display: 'flex' }}>
                <div
                  style={{
                    display: 'flex',
                    fontSize: 72,
                    fontWeight: 500,
                    lineHeight: 1.08,
                    letterSpacing: -1.5,
                    ...(line.mark ? { backgroundImage: `linear-gradient(transparent 62%, ${C.mark} 62%)` } : null),
                  }}
                >
                  {line.text}
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', marginTop: 24, fontSize: 26, lineHeight: 1.4, color: C.muted, maxWidth: 580 }}>
              {content.sub}
            </div>
          </div>
          <div style={{ display: 'flex', fontFamily: 'Geist Mono', fontSize: 20, color: C.muted }}>{new URL(config.siteUrl).host}</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: fontList },
  )
}
