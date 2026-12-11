import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

export async function renderOg(title: string): Promise<ImageResponse> {
  const logo = await readFile(path.join(process.cwd(), 'public', 'brand', 'suikabot-horizontal.png'))
  const src = `data:image/png;base64,${logo.toString('base64')}`
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#fdfbf4',
          padding: '72px 80px',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="SuikaBot" width={480} height={113} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ width: 120, height: 12, background: '#a7c957', borderRadius: 6, marginBottom: 32 }} />
          <div style={{ fontSize: 76, lineHeight: 1.1, fontWeight: 500, color: '#1b240f' }}>{title}</div>
        </div>
      </div>
    ),
    ogSize,
  )
}
