import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const dynamic = 'force-static'
export const alt = 'Daftar Command SuikaBot'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({
    eyebrow: 'Commands',
    lines: [{ text: 'Daftar command' }, { text: 'SuikaBot', mark: true }],
    sub: 'Stiker, downloader, dan lainnya, lengkap dengan cara pakai.',
    visual: 'mascot',
  })
}
