export type ChatStep = {
  from: 'user' | 'bot'
  kind: 'text' | 'mono' | 'media'
  content: string
  mediaLabel?: string
  time: string
}

const menu = [
  '🔰 SuikaBot 🔰',
  '',
  '╭┈─「 BOT COMMANDS 🍉 」',
  '│ • p',
  '│ • hi',
  '│ • .menu',
  '╰┈──',
  '',
  '╭┈─「 STICKER ✏️ 」',
  '│ • .sticker',
  '╰┈──',
  '',
  '╭┈─「 TOOLS 🧰 」',
  '│ • .download',
  '╰┈──',
].join('\n')

export const chatScript: ChatStep[] = [
  { from: 'user', kind: 'text', content: 'p', time: '20.14' },
  {
    from: 'bot',
    kind: 'text',
    content: 'Kamu nyari aku 😨 Kalo mau buat stiker cek perintahnya di .menu ya 😁',
    time: '20.14',
  },
  { from: 'user', kind: 'mono', content: '.menu', time: '20.15' },
  { from: 'bot', kind: 'mono', content: menu, time: '20.15' },
  { from: 'user', kind: 'media', content: '.s', mediaLabel: '[gambar dari pemilik]', time: '20.16' },
  { from: 'bot', kind: 'media', content: '', mediaLabel: '[stiker dari pemilik]', time: '20.16' },
]
