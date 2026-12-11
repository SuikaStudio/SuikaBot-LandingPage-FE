export type FaqItem = { q: string; a: string }

export const PRIVACY_PHRASE = 'Privacy Policy Suika Studio'

export const faqItems: FaqItem[] = [
  {
    q: 'Gimana cara pakai SuikaBot?',
    a: 'Klik "Chat SuikaBot", lalu kirim .menu untuk melihat daftar perintah. Bisa juga mulai dengan "p" atau "hi".',
  },
  {
    q: 'Bisa dimasukkan ke grup?',
    a: 'Bisa. Minta admin grup mengundang nomor SuikaBot yang sedang aktif.',
  },
  {
    q: 'Kenapa nomornya ganti-ganti?',
    a: 'Nomor bot kadang diblokir WhatsApp. Kalau itu terjadi, SuikaBot pindah ke nomor cadangan. Nomor yang aktif selalu ada di halaman Status.',
  },
  {
    q: 'Kenapa bot kadang mati?',
    a: 'Server SuikaBot di-host sendiri, jadi bisa mati saat listrik padam (belum ada UPS) atau internet terganggu.',
  },
  {
    q: 'Kenapa balasannya agak lama?',
    a: 'Jeda 3 sampai 5 detik (atau lebih di fitur tertentu) memang disengaja, supaya nomor tidak dianggap spam dan tidak diblokir.',
  },
  {
    q: 'Gimana caranya masuk leaderboard Traktir?',
    a: 'Traktir lewat perintah traktir di SuikaBot. Nama penyumbang teratas tampil di leaderboard.',
  },
  {
    q: 'Gimana pesanku bisa masuk "Apa Kata Mereka"?',
    a: 'Kirim .feedback beserta pesanmu di SuikaBot. Pesan yang terpilih setelah direview admin akan ditampilkan.',
  },
  {
    q: 'Apakah SuikaBot gratis?',
    a: 'Saat ini gratis. Ke depan mungkin ada fitur berbayar tambahan (freemium).',
  },
  {
    q: 'Apakah chat saya disimpan?',
    a: `Hanya saat memakai fitur .ai, supaya percakapan dengan AI tetap nyambung. Kamu bisa menghapus data itu sendiri lewat SuikaBot. Detailnya ada di ${PRIVACY_PHRASE}.`,
  },
  {
    q: 'Gimana cara lapor bug atau kasih saran?',
    a: 'Kirim .feedback di SuikaBot.',
  },
]

export function faqJsonLd(items: FaqItem[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  }
}
