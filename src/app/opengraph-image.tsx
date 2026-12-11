import { ogContentType, ogSize, renderOg } from '@/lib/og'

export const dynamic = 'force-static'
export const alt = 'Bot WhatsApp untuk chat pribadi dan grup'
export const size = ogSize
export const contentType = ogContentType

export default function Image() {
  return renderOg('Bot WhatsApp untuk chat pribadi dan grup')
}
