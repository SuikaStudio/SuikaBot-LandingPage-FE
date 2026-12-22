# Desain: Website Publik SuikaBot (Proyek 1 dari 3)

- **Tanggal:** 2026-12-11
- **Branch:** `core/rewrite/init`
- **Dasar:** [docs/PRD.md](../../PRD.md), wawancara discovery, sesi mockup visual (hero A v3)
- **Urutan proyek yang disepakati:** (1) website publik, dokumen ini; (2) halaman `/brand`; (3) dashboard admin `/sb` dan login. Proyek 2 dan 3 punya desain sendiri nanti.

## 1. Tujuan dan alasannya

SuikaBot, bot WhatsApp gratis, aktif lagi setelah lama vakum dan sekarang menjadi produk Suika Studio. Website lama tidak menjelaskan apa yang bisa dilakukan bot, dua section-nya rusak, dan CTA-nya menyuruh mengetik `.menu` padahal pengunjung belum ada di WhatsApp.

Website baru harus:
1. Membawa pengunjung ke chat WhatsApp dengan nomor bot yang **sedang online**, dalam satu klik.
2. Menjadi wajah resmi SuikaBot di bawah Suika Studio: menjelaskan fitur, daftar command, statistik pengguna, dan status nomor secara jujur.

Pengunjung: pengguna WhatsApp umum, pengguna lama yang kembali, admin grup sirkel atau pribadi (bukan sekolah atau institusi), dan kenalan atau calon klien Suika Studio. Bahasa: Indonesia saja.

## 2. Goals, non-goals, anti-goals

**Goals**
- Klik "Chat SuikaBot" membuka WhatsApp ke nomor yang online.
- Daftar command terbaca mesin pencari (halaman `/commands` di-render saat build).
- Website tetap tampil dan bisa dipakai walau API backend mati.
- CTR klik CTA bisa diukur sejak hari rilis.

**Non-goals (proyek ini)**
- Halaman `/brand` (proyek 2), dashboard admin dan login `/sb` (proyek 3).
- Register, URL shortener `/s/:code`, converter, bahasa Inggris, halaman Privacy/ToS sendiri (cukup link ke https://suikastd.dev).
- Mengubah backend API. Desain ini hanya menetapkan kontrak yang dibutuhkan frontend.

**Anti-goals (gagal walau secara teknis jalan)**
- Ada angka, testimoni, nama, atau fitur yang dikarang tampil di production.
- Section yang skeleton selamanya, atau daftar kosong tanpa penjelasan.
- Tombol CTA membuka nomor yang mati atau diblokir.
- Latar beranimasi membuat teks sulit dibaca atau halaman berat di HP kelas bawah.
- Link di navbar ke halaman yang belum ada (misalnya `/brand` sebelum proyek 2 selesai).

## 3. Batasan

- **Hosting:** Cloudflare Pages, file statis. Tidak ada server Node.
- **Framework:** Next.js (pilihan pemilik), App Router, `output: 'export'`.
- **Backend:** API SuikaBot di repo terpisah, di-host sendiri, kadang mati karena listrik padam atau gangguan internet. Beberapa endpoint belum ada.
- **Privasi:** Privacy Policy dan ToS milik Suika Studio di suikastd.dev.
- **Aturan antislop (mode during)** berlaku untuk semua UI dan copy: tanpa karakter em dash di teks, kontras WCAG AA, tap target minimal 44 px, state kosong/loading/error untuk setiap data, tanpa data karangan, Delivery Gate sebelum serah terima.

## 4. Pendekatan yang dipertimbangkan

| # | Pendekatan | Kelebihan | Kekurangan |
|---|---|---|---|
| 1 | Semua data diambil di browser | Paling sederhana, data selalu terbaru | Isi `/commands` tidak terbaca Google dan preview link |
| **2** | **Snapshot saat build + data cepat berubah diambil di browser** | Statis dan tahan API mati, daftar command terbaca Google | Command baru muncul setelah build berikutnya (maks. sehari, atau langsung bila dipicu manual) |
| 3 | SSR di Cloudflare Workers (`@opennextjs/cloudflare`) | Selalu terbaru dan terbaca Google | Deploy pindah ke Workers, setiap kunjungan bergantung pada backend yang di-host sendiri |

**Dipilih: 2** (pemilik setuju). Alasannya: backend di-host sendiri dan kadang mati, sedangkan daftar command jarang berubah dibanding status nomor. Situs tetap statis dan tidak ikut mati, tapi tetap bisa ditemukan di Google.

## 5. Keputusan pemilik (sudah final)

- Nama produk: **SuikaBot** (satu kata). Penanda "by Suika Studio".
- CTA utama "Chat SuikaBot" otomatis membuka nomor online. Daftar semua nomor ada di `/status`.
- Data command dari API. Cuplikan di beranda + halaman `/commands` terpisah.
- `/status` halaman terpisah. FAQ menjadi section di beranda.
- Testimoni dan Leaderboard Traktir dipertahankan dengan data asli dari API.
- Testimoni berasal dari perintah `.feedback` di bot yang lolos review admin.
- Traktir dilakukan lewat perintah di bot (`.traktir` atau `.donate`, nama pasti belum dicek).
- Susunan hero A: teks di kiri, simulasi chat WhatsApp beranimasi di kanan, dibangun dengan HTML/CSS (bukan GIF).
- Latar tidak polos: pita cahaya berbutir yang bergerak pelan (terinspirasi open-codereview.ai, versi terang).
- Analytics: Cloudflare Web Analytics (traffic) + Microsoft Clarity (heatmap, rekaman, event klik CTA).
- Sistem brand: tipografi dan aturan dari panduan Suika Studio, warna dan maskot dari palet Canva SuikaBot.

## 6. Desain

### 6.1 Peta halaman dan navigasi

| Rute | Isi |
|---|---|
| `/` | Beranda (6.3) |
| `/commands` | Daftar command lengkap: pencarian, filter kategori, filter pribadi/grup |
| `/status` | Semua nomor bot: status, alasan, versi, tombol chat untuk yang online |
| 404 | Pesan singkat, link ke beranda, CTA chat |

Navbar: logo SuikaBot (ke `/`), "Commands", "Status", tombol pill "Chat SuikaBot". Di mobile: logo, tombol chat, dan menu yang bisa dibuka-tutup.
Footer: "by Suika Studio" (link ke https://suikastd.dev), Channel WhatsApp (`https://www.whatsapp.com/channel/0029VaNiu6g3bbV7077Sb429`), GitHub (`https://github.com/SuikaBot`), Privacy Policy dan Terms of Service (link ke halaman di suikastd.dev), tahun copyright dinamis. Ikon sosial tanpa tujuan asli tidak ditampilkan.

### 6.2 Sistem visual (token)

**Warna** (dari palet Canva SuikaBot; kontras sudah dihitung)

| Token | Hex | Peran |
|---|---|---|
| `surface` | `#fdfbf4` | Latar utama |
| `surface-2` | `#f4f0d7` | Kartu, blok alternatif |
| `line` | `#eae8dc` | Garis dan border |
| `text` | `#1b240f` | Teks utama (15,5:1 di atas `surface`) |
| `muted` | `#5c6150` | Teks sekunder (6,2:1). Warna turunan, bukan dari Canva |
| `lime` | `#a7c957` | Aksen tunggal: tombol CTA (teks `text` di atasnya 8,5:1), highlight |
| `green` | `#6a994e` | Warna logo dan ilustrasi. **Tidak** untuk teks di atas krem (3,2:1) |
| `green-text` | `#3f5d2e` | Teks hijau dan label (7,2:1). Warna turunan |
| `red` | `#f25e5e` | Aksen semangka, dipakai sangat sedikit (misalnya status banned) |
| `salmon` | `#f4978e` | Salah satu warna latar beranimasi |
| `yellow` | `#f2c94c` | Aksen Traktir (podium) |

Hanya satu aksen dominan: `lime`. Warna lain untuk status dan ilustrasi.

**Tipografi** (mengikuti panduan Suika Studio)
- Geist Sans untuk semua teks, Geist Mono untuk label, angka teknis, dan nama command.
- Dua ketebalan saja: 400 untuk isi, 500 untuk judul (Geist tidak menyediakan 450 di semua sumber; 500 adalah pendekatan terdekat. Builder boleh memakai 450 bila font variabel tersedia).
- Hierarki: label mono kecil huruf kapital, judul, isi warna `muted`, tombol pill.
- Isi minimal 16 px di mobile. Judul hero sekitar 46 px di desktop, mengecil di mobile.

**Bentuk:** tombol pill (radius penuh), kartu radius 12 sampai 16 px, bayangan sangat tipis atau tidak ada.

**Logo:** pakai file logo SuikaBot asli dari pemilik (maskot hijau + wordmark). Sampai file tersedia, gunakan placeholder teks "SuikaBot" yang jelas, bukan logo buatan.

**Dial antislop:** ENERGY 2 / RHYTHM 2 / MOTION 2. Satu titik fokus per layar (CTA di hero). Motif identitas: gelembung chat WhatsApp dan nama command dalam Geist Mono.

### 6.3 Beranda (urutan section)

1. **Hero.** Label mono "Bot WhatsApp · by Suika Studio", judul, satu kalimat penjelas, tombol "Chat SuikaBot" (utama) dan "Lihat commands" (ke `/commands`), baris info mono berisi total pengguna, versi, dan jumlah nomor online dari API (baris ini disembunyikan bila API gagal; tidak menampilkan 0). Di kanan: simulasi chat (6.5). Di belakang: latar beranimasi (6.6).
2. **Statistik.** Total pengguna, chat pribadi, grup, versi bot. Angka naik saat terlihat (count-up), menghormati reduced motion.
3. **Fitur unggulan.** Maksimal 8 command bertanda `is_featured` dari snapshot command; bila tidak ada yang bertanda, ambil satu command pertama per kategori. Saat rilis daftarnya baru 5 command dalam 3 kategori (6.10), jadi section ini menampilkan per kategori (Sticker, Tools, Bot Commands) dan tidak boleh diisi tambahan karangan agar terlihat penuh. Link "Lihat semua command".
4. **Apa Kata Mereka.** Testimoni dari API. Bila kosong: section diganti ajakan singkat "Kirim `.feedback` di SuikaBot, pesan terpilih tampil di sini" dengan tombol yang membuka chat berisi `.feedback `. Carousel bisa dijeda dan dipakai dengan keyboard.
5. **Leaderboard Traktir.** 10 teratas, podium untuk 3 besar (aksen `yellow`), nominal format Rupiah. Tombol "Traktir SuikaBot" membuka chat bot berisi perintah traktir. Bila kosong: tampilkan hanya ajakan dan tombolnya.
6. **Nomor bot (ringkas).** Jumlah nomor online dan link ke `/status`.
7. **FAQ** (6.7).
8. **Footer** (6.1).

Section di bawah hero muncul halus saat di-scroll (fade + geser sedikit, sekali saja). Tanpa parallax.

### 6.4 Logika CTA "Chat SuikaBot"

Nomor yang dibuka CTA **ditentukan admin dari dashboard** (keputusan pemilik): admin menandai satu nomor sebagai nomor aktif, dan API menyajikannya sebagai `data.suikaActive`. Website tidak menebak sendiri berdasarkan teks `reason`.

Satu fungsi murni `pickOnlineBot(list, active)`:
1. Bila `active` ada dan berstatus online, pakai `active`.
2. Bila tidak, pakai bot pertama di `suikaBotList` yang `status === true` dan `reason`-nya tidak mengandung "Banned" (urutan `created_at` paling lama lebih dulu, sama dengan website lama). Ini hanya cadangan sampai dashboard proyek 3 menjamin `suikaActive` selalu terisi.
3. Bila tidak ada, kembalikan `null`.

Kebutuhan ke backend: `suikaActive` harus memuat `bot_id` dan `status` (selain `version`). Bila saat ini belum, builder mencocokkan lewat field yang tersedia dan mencatat kekurangannya.

Perilaku tombol:
- Data belum dimuat: tombol tetap aktif. Saat diklik, tunggu data maksimal 3 detik, lalu lanjut sesuai hasil.
- Ada nomor online: buka `https://wa.me/<bot_id>?text=<teks pembuka>` di tab baru. Teks pembuka: `.menu`.
- Tidak ada yang online atau API gagal: tampilkan dialog singkat (bisa ditutup dengan Escape) yang menjelaskan semua nomor sedang tidak aktif, dengan link ke `/status` dan Channel WhatsApp.
- Setiap klik mengirim event Clarity `chat_cta_click` dengan atribut `location` (`hero`, `navbar`, `status`, `404`) dan `result` (`opened`, `no_bot`, `error`).

Semua tombol "buka chat dengan perintah" (Traktir, `.feedback`) memakai fungsi yang sama dengan teks berbeda.

### 6.5 Simulasi chat WhatsApp

- Dibangun dengan HTML/CSS (dan sedikit JS untuk urutan), bukan GIF atau video.
- Tampilan seperti WhatsApp: header dengan avatar dan "online", gelembung keluar hijau dengan jam dan centang biru, gelembung masuk putih, indikator mengetik (tiga titik).
- Skenario disimpan sebagai data (`chatScript`), bisa diganti tanpa mengubah komponen. Skenario awal memakai balasan asli bot (dari pemilik, 2026-12-11):
  1. Pengguna: `p`. Bot (setelah indikator mengetik): "Kamu nyari aku 😨 Kalo mau buat stiker cek perintahnya di .menu ya 😁"
  2. Pengguna: `.menu`. Bot: versi ringkas balasan menu asli (judul "🔰 SuikaBot 🔰", lalu blok kategori BOT COMMANDS 🍉, STICKER ✏️, TOOLS 🧰 dengan command-nya), memakai format teks WhatsApp yang sama (tebal, garis `╭┈─` / `│ •` / `╰┈──`) dalam font mono. Versi di judul menu diisi dari API, atau dihilangkan bila tidak tersedia.
  3. Pengguna mengirim gambar dengan `.sticker`. Bot membalas stiker. Gambar dan stiker memakai aset dari pemilik; sampai ada, pakai placeholder bertanda jelas.
- Jeda bot sebelum membalas dibuat terasa nyata tapi dipersingkat (sekitar 1 sampai 1,5 detik), karena aslinya 3 sampai 5 detik.
- Berputar ulang setelah jeda. Ada tombol Jeda/Lanjut (gerak lebih dari 5 detik wajib bisa dijeda). Dengan `prefers-reduced-motion`, tampil percakapan lengkap tanpa animasi.
- Elemen dekoratif diberi `aria-hidden`, dengan satu ringkasan teks untuk pembaca layar.
- Tidak memakai logo atau nama WhatsApp di dalam simulasi.

### 6.6 Latar beranimasi

- Tiga gumpalan gradasi (lime, hijau logo, salem) yang di-blur, bergerak pelan dengan CSS `@keyframes` (siklus 18 sampai 26 detik), ditambah lapisan tekstur grain dari SVG `feTurbulence`. Tanpa canvas atau WebGL.
- Hanya animasi `transform` dan `opacity` agar ringan.
- Hanya di hero, dengan versi lebih tipis dan diam di halaman lain.
- Berhenti saat `prefers-reduced-motion`, dan ikut berhenti saat tombol Jeda simulasi chat ditekan.
- Kontras teks di atas latar dicek di titik paling terang dan paling gelap.

### 6.7 FAQ (isi final dari pemilik, copy dirapikan saat implementasi)

1. **Gimana cara pakai SuikaBot?** Klik "Chat SuikaBot", lalu kirim `.menu` untuk melihat daftar perintah. Bisa juga mulai dengan "p" atau "hi".
2. **Bisa dimasukkan ke grup?** Bisa. Minta admin grup mengundang nomor SuikaBot yang sedang aktif.
3. **Kenapa nomornya ganti-ganti?** Nomor bot kadang diblokir WhatsApp. Kalau itu terjadi, SuikaBot pindah ke nomor cadangan. Nomor yang aktif selalu ada di halaman Status.
4. **Kenapa bot kadang mati?** Server SuikaBot di-host sendiri, jadi bisa mati saat listrik padam (belum ada UPS) atau internet terganggu.
5. **Kenapa balasannya agak lama?** Jeda 3 sampai 5 detik (atau lebih di fitur tertentu) memang disengaja, supaya nomor tidak dianggap spam dan tidak diblokir.
6. **Gimana caranya masuk leaderboard Traktir?** Traktir lewat perintah traktir di SuikaBot. Nama penyumbang teratas tampil di leaderboard. (Nama perintah dan cara nama tampil perlu dicek pemilik.)
7. **Gimana pesanku bisa masuk "Apa Kata Mereka"?** Kirim `.feedback` beserta pesanmu di SuikaBot. Pesan yang terpilih setelah direview admin akan ditampilkan.
8. **Apakah SuikaBot gratis?** Saat ini gratis. Ke depan mungkin ada fitur berbayar tambahan (freemium).
9. **Apakah chat saya disimpan?** Hanya saat memakai fitur `.ai`, supaya percakapan dengan AI tetap nyambung. Kamu bisa menghapus data itu sendiri. (Perintah hapus perlu dicek pemilik.) Detailnya ada di Privacy Policy Suika Studio.
10. **Gimana cara lapor bug atau kasih saran?** Kirim `.feedback` di SuikaBot.

Accordion native (`<details>`/`<summary>` atau setara yang bisa dipakai dengan keyboard), ditandai structured data `FAQPage`.

### 6.8 `/commands`

- Di-render saat build dari snapshot command, lalu diperbarui diam-diam di browser bila API hidup (tanpa mengubah tata letak saat data sama).
- Pencarian (nama, alias, deskripsi), filter kategori, dan filter "bisa di grup" / "bisa di chat pribadi". Filter tersimpan di query string (`?q=sticker&kategori=media`) agar bisa dibagikan.
- Setiap command tampil sebagai kartu ringkas (nama mono, alias, judul, deskripsi, tanda "baru" bila `is_new`) yang bisa dibuka untuk detail: mode pemakaian, opsi, contoh, batasan, dan daftar platform (untuk `.download`, ditampilkan sebagai daftar chip yang bisa dicari). Pencarian juga mencocokkan nama platform, jadi mengetik "tiktok" menemukan `.download`.
- Tombol salin nama command, dan tombol "Coba di WhatsApp" yang membuka chat bot berisi command itu.
- State: hasil kosong ("Command tidak ditemukan"), dan pesan kecil bila data snapshot sudah lama dan API gagal diperbarui.

### 6.9 `/status`

- Data dari `GET {API}/web/suika-bot-list`, diambil di browser, diperbarui otomatis tiap 60 detik saat tab terlihat, ditambah tombol "Muat ulang".
- Setiap nomor: nama, status (Online, Offline, Banned, Backup) dengan label teks dan ikon (bukan warna saja), alasan bila ada, versi, nomor yang disamarkan seperti website lama, tombol "Chat" hanya untuk yang online.
- Waktu terakhir data dimuat (waktu di browser, karena API belum menyediakan).
- State loading, error (dengan tombol coba lagi dan link Channel), dan kosong.

### 6.10 Kontrak data

Format mengikuti API yang sudah ada: pembungkus `data`, nama field `snake_case`.

**Sudah ada (dipakai apa adanya)**
- `GET {API}/web/suika-bot-list` → `data.suikaBotList[]` dengan `name`, `status` (boolean), `reason`, `bot_id` (nomor), `created_at`; dan `data.suikaActive` dengan `version`.
- `GET {API}/total-identities/wa` → `total`, `detail[0].total` (chat pribadi), `detail[1].total` (grup). Catatan: tanpa pembungkus `data`, dan urutan `detail` diasumsikan tetap seperti kode lama.

**Baru (diusulkan ke backend; frontend memakai mock dengan bentuk yang sama sampai tersedia)**

```jsonc
// GET {API}/web/commands
{ "data": {
  "updated_at": "2026-12-11T08:00:00Z",
  "categories": [{ "id": "media", "name": "Media", "description": "Stiker, gambar, video" }],
  "commands": [{
    "name": ".sticker", "aliases": [".s"], "category": "sticker",
    "title": "Buat & Convert Stiker",
    "description": "Ubah foto, video, GIF, dokumen, atau teks jadi stiker, dan ubah stiker kembali jadi foto atau GIF",
    "modes": [
      { "title": "Buat stiker (media ke stiker)", "usage": ".s", "how": "Kirim atau reply foto, video, GIF, atau dokumen" },
      { "title": "Stiker teks (chat ke stiker)", "usage": ".s", "how": "Reply pesan teks" },
      { "title": "Ekstrak media (stiker ke foto/GIF)", "usage": ".s", "how": "Reply stiker" }
    ],
    "options": [{ "flag": "--pack", "description": null }],
    "examples": [".s --brat --pack SuikaSticker"],
    "limits": ["Maksimal ukuran file 5 MB"],
    "platforms": [],
    "scope": ["private", "group"],
    "is_new": false, "is_featured": true
  }]
}}

// GET {API}/web/testimonials   (hanya feedback berstatus approved)
{ "data": [{ "id": "fb_123", "name": "Nama pengirim", "label": "Pengguna grup",
  "message": "Isi feedback", "created_at": "2026-11-02T10:00:00Z" }] }

// GET {API}/web/traktir-leaderboard?limit=10
{ "data": { "updated_at": "2026-12-11T08:00:00Z", "items": [
  { "rank": 1, "name": "Nama", "total_amount": 150000, "count": 6 } ] } }
```

- `total_amount` dalam Rupiah, bilangan bulat.
- Backend menentukan nama yang boleh tampil (misalnya disamarkan atau anonim).
- Statistik pemakaian command (`/web/command-usage`) **tidak dipakai** di proyek ini. Dicatat untuk nanti.
- Model feedback di backend (status `pending` / `approved` / `rejected`) akan dibahas di desain proyek 3 (dashboard admin).

### 6.11 Lapisan data di frontend

- `lib/api/` berisi fungsi bertipe untuk setiap endpoint, dengan timeout (misalnya 8 detik) dan error yang tertangkap, tidak ditelan diam-diam.
- **Mock (hanya development dan test):** bila `NEXT_PUBLIC_API_URL` tidak diisi, atau endpoint baru mengembalikan 404, mode development memakai fixture di `src/mocks/` dengan bentuk sama persis agar semua state bisa dicoba. Di production build, fixture **tidak pernah** dipakai: testimoni dan Traktir yang endpoint-nya belum ada memakai state kosong.
- **Snapshot command (sumber data asli saat rilis):** `src/data/commands.snapshot.json` di-commit ke repo dan **ditulis tangan dari daftar command asli** (keputusan pemilik). Isi awalnya dari balasan `.menu` bot per 2026-12-11:

  | Kategori | Command |
  |---|---|
  | Bot Commands 🍉 | `p`, `hi`, `.menu` |
  | Sticker ✏️ | `.sticker` |
  | Tools 🧰 | `.download` |

  Isi detail diambil dari teks bantuan asli bot yang dikirim pemilik (2026-12-11, masih draf dan bisa direvisi):
  - **`.sticker` (alias `.s`), "Buat & Convert Stiker":** tiga mode (media ke stiker, teks ke stiker, stiker ke foto PNG/GIF). Opsi `--nowm`, `--pack`, `--author`, `--quote`, `--brat`, `--bratnim`. Batasan: file maks. 5 MB, video/GIF maks. 7 detik, teks maks. 12 sampai 18 kata.
  - **`.download` (alias `.dl`), "Downloader":** unduh video, audio, atau foto dari media sosial dengan `.dl <link>`, atau reply pesan berisi link dengan `.dl`. Opsi `--audio`, `--mute`, `--doc`, `--quality <resolusi>`, `--bitrate <kbps>`. Batasan: file maks. 20 MB. Platform: bilibili, bluesky, dailymotion, facebook, instagram, loom, medal, ok, pinterest, newgrounds, reddit, rutube, snapchat, soundcloud, streamable, tiktok, tumblr, twitch clips, twitter, vimeo, vk, youtube.
  - **`p`, `hi`:** menyapa bot. **`.menu`:** melihat daftar perintah.

  Penjelasan per opsi (misalnya apa fungsi `--brat` atau `--nowm`) belum ada di teks bantuan, jadi `description` opsi dibiarkan `null` dan website hanya menampilkan nama opsinya, sampai pemilik melengkapinya. `scope` (pribadi/grup) per command juga belum dikonfirmasi; sementara diasumsikan keduanya, dan ditandai untuk dicek sebelum rilis. Contoh perintah di teks bantuan `.sticker` memakai `--author SuikaDev`; di website contoh ini ditampilkan apa adanya kecuali pemilik ingin menggantinya (nama brand yang dibakukan adalah SuikaBot dan Suika Studio).
- **Pembaruan otomatis:** script prebuild mencoba mengambil `/web/commands`. Bila berhasil, hasilnya menggantikan snapshot untuk build itu. Bila gagal (endpoint belum ada, API mati, atau API tidak bisa diakses dari server GitHub), build memakai snapshot yang di-commit dan menulis peringatan di log. Jadi build tidak pernah gagal karena API, dan daftar command tidak pernah kosong.
- Komponen data di browser memakai satu hook fetch sederhana (state `loading` / `success` / `empty` / `error`). Tidak perlu Redux atau library state global.

### 6.12 Teknis

- **Next.js** versi stabil terbaru, App Router, **TypeScript** (keputusan saya: kontrak data jadi tercek), `output: 'export'`, `images.unoptimized: true`, `trailingSlash: true` agar rute statis rapi di Cloudflare Pages.
- **Tailwind CSS** versi stabil terbaru, token di 6.2 sebagai tema.
- **Font:** Geist dan Geist Mono di-host sendiri lewat `next/font` (paket `geist`), tanpa memuat dari Google saat runtime.
- **Animasi:** CSS untuk latar dan scroll reveal, JS kecil untuk urutan chat. Tidak memakai framer-motion kecuali benar-benar dibutuhkan.
- **SEO:** metadata per halaman, canonical dari `NEXT_PUBLIC_SITE_URL`, OG image PNG 1200×630 per halaman publik, `sitemap.xml`, `robots.txt`, `<html lang="id">`.
- **Analytics:** beacon Cloudflare Web Analytics (`defer`) dan Clarity dimuat setelah halaman idle. Event klik lewat satu helper `track(event, attrs)` yang aman bila Clarity tidak termuat. **Keputusan saya:** Clarity dijalankan dengan cookie dimatikan (pengaturan project Clarity), dan Cloudflare Web Analytics memang tanpa cookie, jadi tidak perlu banner persetujuan cookie. Rekaman Clarity menyamarkan teks input secara default. Privacy Policy suikastd.dev tetap perlu menyebut kedua alat ini.
- **Env:** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CF_BEACON_TOKEN`, `NEXT_PUBLIC_CLARITY_ID`. Semua tercatat di `.env.example`.
- **Kode lama:** isi `src/` versi Vite, `index.html`, `vite.config.js`, dan dependency lama dihapus di branch ini. Riwayatnya tetap di git. Menghapus kode admin lama tidak menimbulkan downtime: rute `/sb/*` sudah dinonaktifkan (di-comment) di `src/routes/index.jsx` sejak commit "disable obsolete route", jadi production saat ini memang tidak menyajikan dashboard admin. Kode itu tetap bisa dirujuk dari git saat proyek 3. Aset yang masih berguna (logo, favicon) dipindah ke `public/` bila dipakai.
- **`.superpowers/`** ditambahkan ke `.gitignore`.

### 6.13 CI dan deploy

- `deploy-prod.yml` (push ke `main`): ganti output `dist` menjadi `out`, prefix env `VITE_` menjadi `NEXT_PUBLIC_`, langkah lain (versioning, release) tetap.
- Workflow baru `rebuild-data.yml`: `schedule` setiap hari 20.00 UTC (03.00 WIB) dan `workflow_dispatch`. Hanya build dan deploy dari `main`, **tanpa** menaikkan versi atau membuat release.
- `pr-check.yml`: jalankan lint, typecheck, test, dan build.
- **Preview (keputusan saya):** push ke `dev` men-deploy ke Cloudflare Pages sebagai preview (`wrangler pages deploy out --branch=dev`), dengan `NEXT_PUBLIC_SITE_URL` milik preview, `robots.txt` yang melarang indeks, dan meta `noindex`. Review copy oleh pemilik dan cek preview link WhatsApp dilakukan di URL preview ini sebelum merge ke `main`.
- `package-lock.json` sebaiknya di-commit (sekarang di-`.gitignore`) agar build bisa diulang persis. **Perlu persetujuan pemilik.**

### 6.14 Aksesibilitas dan mobile

- Mobile-first, lebar 360 px ke atas, tanpa scroll horizontal, tap target minimal 44 px.
- Kontras AA di semua teks, termasuk di atas latar beranimasi.
- Fokus keyboard terlihat, urutan Tab logis, dialog ditutup dengan Escape, semua kontrol punya nama yang bisa dibaca.
- Status tidak hanya dibedakan dengan warna.
- Semua gerak berhenti dengan `prefers-reduced-motion`.

### 6.15 Pengujian

- **Unit (Vitest):** `pickOnlineBot`, format Rupiah, filter dan pencarian command, fallback mock dan snapshot, pembentukan link `wa.me`.
- **Build:** `next build` sukses dengan API hidup, API mati, dan tanpa `NEXT_PUBLIC_API_URL`.
- **Klik manual dengan browser (sesuai Delivery Gate antislop):** setiap tombol, link, filter, accordion, dialog, menu mobile, dan tombol jeda, di desktop dan lebar 360 px, tanpa error di console. Hasilnya dicatat per elemen.
- **Preview link:** cek tampilan OG di WhatsApp untuk `/`, `/commands`, `/status`.

## 7. Diserahkan ke builder

- Struktur folder dan nama komponen.
- Detail copy (judul, kalimat penjelas, label tombol) mengikuti arah "santai tapi rapi": sapaan "kamu", kalimat pendek, tanpa slang berlebihan, tanpa tanda seru ganda, tanpa karakter em dash. Copy final ditunjukkan ke pemilik sebelum rilis.
- Ukuran tipografi persis, jarak, dan breakpoint, mengikuti mockup hero A v3.
- Bentuk dialog "semua nomor tidak aktif".

## 8. Hal yang masih perlu dicek pemilik (tidak memblokir mulai kerja)

1. File logo SuikaBot (SVG atau PNG transparan), dan gambar plus stiker untuk simulasi chat.
2. Daftar command tambahan (bila ada), penjelasan tiap opsi (`--brat`, `--nowm`, `--quality`, dan lainnya), dan apakah setiap command bisa dipakai di chat pribadi dan grup.
3. Nama persis perintah traktir (`.traktir` atau `.donate`) dan perintah hapus data `.ai`. Keduanya belum muncul di `.menu` sekarang.
4. Field yang dimuat `suikaActive` di API saat ini (perlu `bot_id` dan `status`).
5. **Apakah API bisa diakses dari server GitHub Actions** (untuk pembaruan command harian). Tidak memblokir: bila tidak bisa, build tetap memakai snapshot yang di-commit, dan pembaruan command dilakukan dengan mengubah file snapshot. Dibahas lagi nanti.
6. Commit `package-lock.json` atau tidak.
7. Pembaruan Privacy Policy di suikastd.dev untuk Clarity, Cloudflare Web Analytics, dan penyimpanan chat `.ai`.
