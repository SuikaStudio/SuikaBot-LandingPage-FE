export type ChatStep = {
  from: 'user' | 'bot'
  kind: 'text' | 'mono' | 'media'
  content: string
  // image: photo sent with .s; sticker: the sticker SuikaBot makes from it; video: a .dl result;
  // user-sticker: a sticker the user sends; gif: SuikaBot turning that sticker back into a GIF.
  media?: 'image' | 'sticker' | 'video' | 'user-sticker' | 'gif'
  // Text of the message this one replies to, shown as a quote above it.
  quote?: string
  time: string
}

export const menuText = [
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
  { from: 'bot', kind: 'mono', content: menuText, time: '20.15' },
  { from: 'user', kind: 'media', content: '.s', media: 'image', time: '20.16' },
  { from: 'bot', kind: 'media', content: '', media: 'sticker', time: '20.16' },
  { from: 'user', kind: 'mono', content: '.dl https://x.com/akun/status/1234', time: '20.17' },
  { from: 'bot', kind: 'media', content: 'Video dari X', media: 'video', time: '20.17' },
  { from: 'user', kind: 'media', content: '', media: 'user-sticker', time: '20.18' },
  { from: 'user', kind: 'mono', content: '.s', quote: 'Stiker', time: '20.18' },
  { from: 'bot', kind: 'media', content: '', media: 'gif', time: '20.18' },
]
