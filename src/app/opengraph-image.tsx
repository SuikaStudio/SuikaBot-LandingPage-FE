import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const dynamic = 'force-static'
export const alt = 'SuikaBot: teman baru di WhatsApp, biar harimu lebih seru.'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg({
    lines: [{ text: 'Teman baru' }, { text: 'di WhatsApp,' }, { text: 'biar harimu', mark: true }, { text: 'lebih seru.', mark: true }],
    sub: 'Chat SuikaBot kapan saja, sendirian atau ajak bareng di grup.',
    visual: 'phone',
  })
}
