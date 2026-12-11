import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const dynamic = 'force-static'
export const alt = 'SuikaBot: ketik perintah, SuikaBot langsung membalas.'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({
    eyebrow: 'Bot WhatsApp · by Suika Studio',
    lines: [{ text: 'Ketik perintah,' }, { text: 'SuikaBot langsung', mark: true }, { text: 'membalas.', mark: true }],
    sub: 'Simpan nomornya, ketik perintah, bot langsung membalas. Bisa di chat pribadi maupun grup.',
    visual: 'phone',
  })
}
