import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const dynamic = 'force-static'
export const alt = 'Status Nomor SuikaBot'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({
    eyebrow: 'Status',
    lines: [{ text: 'Status nomor' }, { text: 'SuikaBot', mark: true }],
    sub: 'Cek nomor yang sedang aktif, versi bot, dan status setiap nomor.',
    visual: 'mascot',
  })
}
