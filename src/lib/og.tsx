import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { config } from '@/lib/config'

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

// The images are drawn at build time. The renderer reads neither woff2 nor webp, so it takes the static Geist TTFs
// from the geist package and PNG copies of the light logo and the mascot kept in src/assets/og.
// Light theme colors, matching the site's light mode.
const C = {
  bg: '#fdfbf4',
  text: '#1b240f',
  muted: '#5c6150',
  greenText: '#3f5d2e',
  lime: '#a7c957',
  mark: '#a7c957',
  waBg: '#efe7dc',
  waHead: '#f6f5f0',
  waIn: '#ffffff',
  waOut: '#d9fdd3',
  waMeta: '#5f6358',
  waAccent: '#3f5d2e',
}

export type OgLine = { text: string; mark?: boolean }
export type OgContent = {
  // The home card leaves it out, like the hero.
  eyebrow?: string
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

// The hero's aura: soft lime, green and salmon light drifting in from the right over the light ground.
// Fades end in the ground color at zero alpha: plain `transparent` fades through grey in the renderer.
const aura = [
  'radial-gradient(38% 30% at 74% 32%, rgba(167, 201, 87, 0.34), rgba(253, 251, 244, 0))',
  'radial-gradient(34% 26% at 86% 70%, rgba(106, 153, 78, 0.22), rgba(253, 251, 244, 0))',
  'radial-gradient(14% 12% at 93% 22%, rgba(244, 151, 142, 0.22), rgba(253, 251, 244, 0))',
].join(', ')

const ink = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

function Icon({ size, color, children }: { size: number; color: string; children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ color }}>
      {children}
    </svg>
  )
}

function Ticks() {
  return (
    <svg width={16} height={11} viewBox="0 0 16 11" style={{ color: '#53bdeb', marginLeft: 3 }}>
      <path d="M1 6l3 3 6-7M6 9l1 1 7-8" {...ink} strokeWidth={1.6} />
    </svg>
  )
}

// The hero's phone frozen on one moment: the end of .menu, a photo sent with .s, and SuikaBot typing.
function Phone({ mascot, photo }: { mascot: string; photo: string }) {
  const mono = { fontFamily: 'Geist Mono', fontSize: 15, lineHeight: 1.4, color: C.text }
  const time = { display: 'flex', alignSelf: 'flex-end', alignItems: 'center', marginTop: 4, fontSize: 12, color: C.waMeta }
  return (
    <div
      style={{
        position: 'absolute',
        right: 96,
        top: 30,
        width: 318,
        height: 570,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 54,
        border: '9px solid #1b2311',
        background: C.waBg,
        boxShadow: '0 36px 70px rgba(27, 36, 15, 0.26)',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', background: C.waHead }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px 6px' }}>
          <div style={{ display: 'flex', fontSize: 15, fontWeight: 500, color: C.text }}>20.16</div>
          <div style={{ display: 'flex', width: 92, height: 26, borderRadius: 13, background: '#111' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 11 }}>
              {[4, 6, 8, 11].map((h) => (
                <div key={h} style={{ display: 'flex', width: 3, height: h, borderRadius: 1, background: C.text }} />
              ))}
            </div>
            <div style={{ display: 'flex', width: 22, height: 11, borderRadius: 3, border: `1.5px solid ${C.text}`, padding: 1.5 }}>
              <div style={{ display: 'flex', width: '75%', height: '100%', borderRadius: 1, background: C.text }} />
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px 12px 12px' }}>
          <Icon size={20} color={C.text}>
            <path d="M15 5l-7 7 7 7" {...ink} strokeWidth={2.2} />
          </Icon>
          <div
            style={{
              display: 'flex',
              width: 42,
              height: 42,
              borderRadius: 21,
              background: C.lime,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mascot} alt="" width={34} height={38} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 500, color: C.text }}>SuikaBot</div>
            <div style={{ fontSize: 13, color: C.waAccent }}>online</div>
          </div>
          <Icon size={22} color={C.text}>
            <rect x="3" y="7" width="12" height="10" rx="2" {...ink} />
            <path d="M15 11l5-3v8l-5-3" {...ink} />
          </Icon>
          <div style={{ display: 'flex', width: 14 }} />
          <Icon size={21} color={C.text}>
            <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z" {...ink} />
          </Icon>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          gap: 10,
          padding: '0 14px 12px',
          backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(27, 36, 15, 0.08) 1.2px, rgba(239, 231, 220, 0) 1.6px)',
          backgroundSize: '18px 18px',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignSelf: 'flex-start',
            background: C.waIn,
            borderRadius: '0 0 14px 14px',
            padding: '8px 14px 8px',
            width: 214,
          }}
        >
          <div style={{ ...mono, display: 'flex' }}>{'╭── TOOLS'}</div>
          <div style={{ ...mono, display: 'flex' }}>{'│ • .download'}</div>
          <div style={{ ...mono, display: 'flex' }}>{'╰──'}</div>
          <div style={time}>20.15</div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignSelf: 'flex-end',
            background: C.waOut,
            borderRadius: 14,
            padding: 5,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" width={176} height={178} style={{ borderRadius: 9 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '6px 6px 2px' }}>
            <div style={{ ...mono, display: 'flex' }}>.s</div>
            <div style={{ display: 'flex', alignItems: 'center', fontSize: 12, color: C.waMeta }}>
              20.16
              <Ticks />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignSelf: 'flex-start', gap: 5, background: C.waIn, borderRadius: 14, padding: '12px 16px' }}>
          {[0.45, 0.7, 0.45].map((o, i) => (
            <div key={i} style={{ display: 'flex', width: 8, height: 8, borderRadius: 4, background: C.waMeta, opacity: o }} />
          ))}
        </div>

        <div style={{ display: 'flex', flexGrow: 1 }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexGrow: 1,
              height: 46,
              borderRadius: 23,
              background: C.waIn,
              padding: '0 14px',
              boxShadow: '0 1px 2px rgba(27, 36, 15, 0.12)',
            }}
          >
            <Icon size={20} color={C.waMeta}>
              <circle cx="12" cy="12" r="9" {...ink} />
              <path d="M8.5 14.5a4.5 4.5 0 007 0M9 10h.01M15 10h.01" {...ink} strokeWidth={2.2} />
            </Icon>
            <div style={{ display: 'flex', flexGrow: 1, fontSize: 15, color: C.waMeta }}>Ketik pesan</div>
            <Icon size={19} color={C.waMeta}>
              <path d="M20 11.5l-8 8a5 5 0 01-7-7l8.5-8.5a3.3 3.3 0 014.7 4.7L9.7 17.2a1.7 1.7 0 01-2.4-2.4L15 7.2" {...ink} />
            </Icon>
            <Icon size={19} color={C.waMeta}>
              <path d="M4 8h3l2-2.5h6L17 8h3v11H4z" {...ink} />
              <circle cx="12" cy="13" r="3.5" {...ink} />
            </Icon>
          </div>
          <div
            style={{
              display: 'flex',
              width: 46,
              height: 46,
              borderRadius: 23,
              background: '#2f5233',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon size={20} color="#ffffff">
              <rect x="9" y="3" width="6" height="11" rx="3" {...ink} />
              <path d="M6 11a6 6 0 0012 0M12 17v4" {...ink} />
            </Icon>
          </div>
        </div>
        <div style={{ display: 'flex', alignSelf: 'center', width: 120, height: 4, borderRadius: 2, background: C.text, marginTop: 4 }} />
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
        backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(167, 201, 87, 0.28) 0%, rgba(167, 201, 87, 0.1) 35%, rgba(253, 251, 244, 0) 65%)',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={mascot} alt="" width={256} height={284} />
    </div>
  )
}

export async function renderOg(content: OgContent): Promise<ImageResponse> {
  const [logo, mascot, photo, fontList] = await Promise.all([
    dataUri('logo-light.png'),
    dataUri('mascot.png'),
    dataUri('chat-photo.png'),
    fonts(),
  ])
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
        {content.visual === 'phone' ? <Phone mascot={mascot} photo={photo} /> : <Mascot mascot={mascot} />}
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
            {content.eyebrow ? (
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
            ) : null}
            {content.lines.map((line, i) => (
              <div key={i} style={{ display: 'flex' }}>
                <div
                  style={{
                    display: 'flex',
                    // Four-line headlines step down so the block still fits the card.
                    fontSize: content.lines.length > 3 ? 64 : 72,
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
