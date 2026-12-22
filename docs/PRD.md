# PRD: Rombak Total Website SuikaBot

## Informasi Dokumen

- **Penulis:** muhismail015 (Suika Studio)
- **Reviewer:** 🔵 belum ditentukan
- **Tanggal:** 2026-12-11
- **Branch:** `core/rewrite/init`
- **Sumber:** audit kode repo ini + wawancara discovery dengan pemilik produk (12 pertanyaan, 2026-12-11)

| Versi | Tanggal    | Penulis       | Perubahan     |
|-------|------------|---------------|---------------|
| 0.1   | 2026-12-11 | muhismail015  | Draf pertama  |

**Penanda gap:**
- 🔶 **Assumption**: diisi dari inferensi atau rekomendasi, belum dikonfirmasi.
- 🔵 **Open Question**: belum diketahui, perlu keputusan atau data.

---

## Daftar Isi

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Target Users & Personas](#3-target-users--personas)
4. [Strategic Context](#4-strategic-context)
5. [Solution Overview](#5-solution-overview)
6. [Success Metrics](#6-success-metrics)
7. [User Stories & Requirements](#7-user-stories--requirements)
8. [Out of Scope](#8-out-of-scope)
9. [Dependencies & Risks](#9-dependencies--risks)
10. [Open Questions](#10-open-questions)
11. [PRD Self-Assessment](#11-prd-self-assessment)

---

## 1. Executive Summary

Kami membangun ulang website SuikaBot sebagai halaman resmi produk SuikaBot di bawah Suika Studio. Sasarannya pengguna WhatsApp umum, pengguna lama yang dulu memakai SuikaBot, admin grup sirkel, dan orang yang ingin melihat karya Suika Studio. Website sekarang tidak menjelaskan apa yang bisa dilakukan bot, dua section-nya rusak, dan CTA-nya meminta pengunjung mengetik `.menu` padahal mereka belum berada di WhatsApp. Versi baru menampilkan fitur, daftar command, statistik, dan status nomor bot dari API. CTA utamanya langsung membuka chat dengan nomor bot yang sedang online. Keberhasilannya diukur dari persentase pengunjung yang mengklik CTA "Chat SuikaBot".

🔶 Assumption: belum ada baseline traffic atau CTR, karena website sekarang tidak memakai analytics. Target angka ditetapkan setelah 2 minggu data pertama (lihat Section 6).

---

## 2. Problem Statement

### Siapa yang mengalami masalah?

Orang yang membuka website SuikaBot: calon pengguna baru, pengguna lama yang mencari tahu apakah SuikaBot aktif lagi setelah lama vakum, admin grup, dan kenalan atau calon klien Suika Studio.

### Apa masalahnya?

Website sekarang tidak menjawab tiga pertanyaan dasar pengunjung: *bot ini bisa apa, apakah masih aktif, dan bagaimana mulai memakainya.*

Temuan dari audit kode:

| Area | Kondisi sekarang | Lokasi |
|---|---|---|
| Fitur & command | Tidak ada daftar fitur atau command sama sekali | seluruh `src/components/LandingPage/` |
| CTA utama | Hero menyuruh "ketik .menu", CTA "Cek Nomor Bot" hanya scroll ke daftar nomor | `Hero/Hero.jsx` |
| Testimoni | 35 kutipan placeholder berbahasa Inggris atas nama aktor Marvel; `loading` tidak pernah `false`, jadi hanya skeleton yang tampil | `Testimonials/Testimonials.jsx` |
| Leaderboard Traktir | `leaderboardData` tidak didefinisikan; `loading` selalu `true`, skeleton selamanya | `TraktirLeaderboard/TraktirLeaderboard.jsx` |
| Statistik | Data live dari API, tapi state loading saling menimpa | `Stats/Stats.jsx` |
| Error API | Error ditelan diam-diam, pengunjung melihat daftar kosong tanpa pesan | `ListBot.jsx`, `Stats.jsx` |
| Brand | Nama bercampur: SuikaBot, SuikaDev, SuikaDev™, SuikaStudio. Alt logo "Flowbite Logo" | Navbar, Footer |
| Link mati | Ikon Facebook, Instagram, GitHub di footer mengarah ke `#!` | `Footer.jsx`, `FooterComponent.jsx` |
| SEO | Hanya satu halaman. OG image berupa SVG, sehingga preview tidak muncul di WhatsApp, Facebook, dan X. Tidak ada sitemap atau robots.txt | `index.html` |
| Analytics | Tidak ada | - |
| Identitas | Tidak ada penanda bahwa SuikaBot sekarang bagian dari Suika Studio | - |

### Kenapa ini merugikan?

- **Bagi pengunjung:** tidak tahu manfaat bot sebelum mencoba, tidak tahu nomor mana yang aktif tanpa scroll, dan melihat section yang tidak pernah selesai loading, yang membuat bot terkesan mati.
- **Bagi Suika Studio:** comeback SuikaBot tidak punya halaman yang bisa dibagikan dengan percaya diri. Testimoni palsu merusak kredibilitas di depan calon klien. Tanpa analytics, tidak ada cara mengetahui apakah website mendatangkan pengguna.

### Bukti

- **Audit kode:** tabel di atas (branch `core/rewrite/init`, 2026-12-11).
- **Wawancara pemilik produk:** SuikaBot sempat vakum lama dan akan aktif kembali. Website harus menjadi wajah resmi yang menjelaskan "SuikaBot ngapain aja, bisa apa aja, total statistik pengguna, command pengguna."
- 🔶 Assumption: belum ada data perilaku pengunjung, keluhan pengguna, atau survei. Masalah di atas disimpulkan dari kode dan pengetahuan pemilik produk, bukan dari riset pengguna.

---

## 3. Target Users & Personas

Keempat kelompok pengunjung disebut setara dalam wawancara. Urutan di bawah adalah usulan prioritas desain.

### Persona primer: Pengguna WhatsApp umum

- **Nama:** Rara, 20 tahun, mahasiswi
- **Konteks:** Memakai WhatsApp sepanjang hari. Tidak teknis. Menemukan SuikaBot dari teman atau grup.
- **Tujuan:** Mendapat fitur praktis di chat tanpa memasang aplikasi lain.
- **Pain point:** Tidak mau menyimpan nomor asing tanpa tahu bot itu bisa apa dan aman atau tidak.
- **Perilaku sekarang:** Mencoba bot yang dibagikan di grup. Berhenti kalau bot tidak membalas.
- 🔶 Assumption: Rara dijadikan primer karena kelompok ini yang paling besar menurut statistik "Personal Chat". Angka pastinya belum dibandingkan dengan "Grup Chat".

### Persona sekunder

**Pengguna lama yang kembali: Dimas, 24 tahun**
- Dulu memakai SuikaBot, lalu berhenti saat bot vakum.
- Butuh tahu: apakah SuikaBot aktif lagi, nomor mana yang sekarang dipakai, dan apa yang berubah.

**Admin grup sirkel: Bayu, 27 tahun**
- Mengelola grup teman atau komunitas kecil. Bukan sekolah atau institusi, dan memasukkan bot atas kemauan sendiri.
- Butuh tahu: fitur grup apa saja yang tersedia, cara memasukkan bot ke grup, dan aturan pemakaiannya.

**Kenalan atau calon klien Suika Studio: Sinta, 31 tahun**
- Mengenal Suika Studio dan ingin melihat produk yang pernah dibuatnya.
- Butuh: bukti bahwa produk ini benar-benar dipakai orang (statistik, testimoni) dan terlihat dikelola dengan rapi.

**Admin internal SuikaBot** (pengguna dashboard `/sb`)
- Tim Suika Studio yang memantau dan mengelola bot: status, restart, dan sumber daya server.

### Jobs-to-be-Done

| Persona | Functional job | Emotional job | Social job |
|---|---|---|---|
| Rara | Tahu fitur bot lalu langsung mencobanya di WA | Merasa aman memakai bot asing | Bisa merekomendasikan bot yang berguna ke teman |
| Dimas | Menemukan nomor aktif terbaru | Yakin bot ini tidak akan hilang lagi | - |
| Bayu | Menambah bot ke grup dan tahu command grup | Tidak malu kalau bot spam atau error di grup | Dianggap admin yang bikin grup lebih seru |
| Sinta | Menilai kualitas kerja Suika Studio | Percaya pada tim di baliknya | - |
| Admin | Mengecek status bot dan me-restart bila mati | Tenang karena tahu kondisi bot | - |

🔶 Assumption: semua persona dan JTBD di atas disusun dari wawancara pemilik produk, belum dari wawancara pengguna.

---

## 4. Strategic Context

### Tujuan bisnis

1. **Akuisisi:** mendatangkan pengguna baru dan mengembalikan pengguna lama sejak SuikaBot aktif lagi.
2. **Kredibilitas:** menjadi halaman resmi SuikaBot sebagai sub-produk Suika Studio, sejajar dengan Fekk Saldo.

### Posisi di Suika Studio

SuikaBot dulu berdiri sendiri, sebelum Suika Studio ada. Sekarang SuikaBot adalah salah satu produk Suika Studio. Website baru perlu memperlihatkan hubungan ini lewat penanda "by Suika Studio" dan dengan mengacu ke kebijakan privasi dan syarat penggunaan di https://suikastd.dev, seperti yang dilakukan Fekk Saldo.

### Lanskap kompetitif

- Pengguna WhatsApp di Indonesia punya banyak pilihan bot gratis yang beredar di grup.
- Pembeda yang bisa ditunjukkan SuikaBot di website: gratis tanpa persetujuan owner, bisa dipakai di chat pribadi maupun grup, status nomor yang transparan, Channel WA untuk update, dan dikelola studio yang jelas.
- 🔵 Open Question: bot pesaing mana yang paling sering dibandingkan pengguna, dan apa yang membuat orang memilih SuikaBot?

### Kenapa sekarang?

SuikaBot akan aktif kembali setelah vakum. Pengguna lama dan baru yang mencari "SuikaBot" akan mendarat di website ini. Kalau yang mereka temukan adalah section rusak dan testimoni palsu, kesempatan comeback hilang.

---

## 5. Solution Overview

### Gambaran

Website multi-halaman berbahasa Indonesia yang menjelaskan SuikaBot dan langsung membawa pengunjung ke chat WhatsApp dengan nomor bot yang sedang online. Data yang berubah-ubah (nomor bot, versi, statistik, command, testimoni, leaderboard) diambil dari API backend SuikaBot, yang berada di repo terpisah. Website juga memuat dashboard admin yang dibangun ulang, dengan login khusus admin.

### Peta halaman

| Rute | Isi | Status |
|---|---|---|
| `/` | Beranda (urutan section di bawah) | Wajib |
| `/commands` | Daftar command lengkap dari API, dengan pencarian dan filter kategori | 🔶 Rekomendasi (pemilik belum memutuskan antara di beranda atau halaman sendiri) |
| `/status` | Status semua nomor bot: online, offline, banned, backup, versi, alasan | Wajib |
| `/brand` | Brand guideline SuikaBot: logo, warna, tipografi, tone, contoh pemakaian | Wajib. 🔵 Path dan isi detail |
| `/sb/login` | Login admin, tanpa register | Wajib |
| `/sb/*` | Dashboard admin | Wajib |
| 404 | Halaman tidak ditemukan, dengan link kembali dan CTA chat | Wajib |
| Privacy Policy, ToS | **Tidak dibuat di sini.** Footer menaut ke https://suikastd.dev | - |

**Alasan rekomendasi `/commands` terpisah:** daftar command cenderung panjang dan terus bertambah. Kalau ditaruh utuh di beranda, beranda jadi berat dan CTA tenggelam. Halaman sendiri bisa dicari, difilter, dan diindeks mesin pencari ("command SuikaBot"). Beranda cukup menampilkan beberapa fitur unggulan dengan link ke `/commands`.

### Beranda (urutan usulan)

1. **Hero:** apa itu SuikaBot dalam satu kalimat, CTA utama "Chat SuikaBot", CTA sekunder ke fitur atau command, dan simulasi percakapan beranimasi yang memperlihatkan contoh pemakaian bot.
2. **Statistik live:** total pengguna, chat pribadi, grup, dan versi bot.
3. **Fitur unggulan:** beberapa kategori atau command andalan, dengan link ke `/commands`.
4. **Testimoni:** kutipan asli dari API.
5. **Leaderboard Traktir:** 10 penyumbang teratas dari API.
6. **Ringkasan nomor bot:** nomor aktif, dengan link ke `/status`.
7. **FAQ:** cara memakai, cara memasukkan bot ke grup, kenapa nomor bisa berganti, aturan pemakaian.
8. **Footer:** penanda "by Suika Studio", Channel WhatsApp, GitHub, Privacy dan ToS (ke suikastd.dev), dan tahun copyright yang dinamis.

🔶 Assumption: urutan dan isi section ini usulan dan bisa diubah di fase desain.

### CTA utama "Chat SuikaBot"

- Website memilih nomor bot yang online secara otomatis dari `GET {API}/web/suika-bot-list`, lalu membuka `https://wa.me/<nomor>` (atau `api.whatsapp.com/send`) dengan teks pembuka yang sudah terisi.
- Daftar lengkap nomor tetap ada di `/status`, untuk pengunjung yang ingin memilih sendiri.
- Kalau semua nomor offline, CTA tidak membuka nomor mati. Pengunjung diberi pesan singkat dan diarahkan ke `/status` dan Channel WhatsApp.
- 🔵 Open Question: aturan pemilihan kalau ada lebih dari satu nomor online. Usulan: pakai urutan prioritas dari API (`suikaActive`).

### Simulasi percakapan

Animasi gelembung chat bergaya WhatsApp di hero: pengguna mengetik command, bot membalas. Tujuannya menunjukkan cara kerja bot tanpa pengunjung harus membuka WhatsApp dulu.
- Harus menghormati `prefers-reduced-motion`, dengan versi statis.
- 🔵 Open Question: command apa yang dipakai di skenario simulasi. Sebaiknya fitur yang paling sering dipakai menurut data command.

### Arah konten

- **Bahasa:** Indonesia saja.
- **Tone:** santai tapi rapi. Sapaan "kamu", kalimat pendek dan jelas, tanpa slang berlebihan, tanda seru ganda, atau sapaan yang terkesan menjawab pertanyaan yang tidak diajukan. 🔶 Assumption: pemilik masih menimbang antara santai dan semi-formal, dan ini rekomendasi tengahnya.
- **Istilah baku:** "SuikaBot", "Suika Studio", "WhatsApp", "Channel WhatsApp". Tidak lagi memakai "SuikaDev".
- **Acuan:** aturan antislop (`.claude/skills/antislop-copywriting/SKILL.md`) berlaku untuk semua copy.
- Semua klaim ("gratis", "tanpa limit") harus sesuai kondisi bot saat rilis. 🔵 Open Question: apakah SuikaBot versi comeback tetap gratis tanpa limit?

### Arah visual

- **Identitas SuikaBot sendiri**, dengan penanda "by Suika Studio".
- 🔵 Open Question: apakah tipografi Suika Studio dipakai di SuikaBot?
- Titik awal palet: warna yang sudah ada (`#dfefb9`, `#9AD0C2`, `#2D9596`, `#265073`, dan biru wordmark `#1490D6`). Ditinjau ulang di fase desain dan didokumentasikan di `/brand`.
- Mobile-first, karena hampir semua pengunjung datang dari tautan di WhatsApp. 🔶 Assumption.
- Kontras dan fokus keyboard mengikuti `antislop-human`.

### Data dari API backend SuikaBot

Backend berada di repo terpisah. Website hanya mengonsumsinya.

| Data | Endpoint | Status |
|---|---|---|
| Nomor bot, status, versi | `GET {API}/web/suika-bot-list` | Sudah ada |
| Total pengguna, chat pribadi, grup | `GET {API}/total-identities/wa` | Sudah ada |
| Monitoring CPU/RAM (admin) | `GET {API}/system-stats` | Sudah ada |
| Restart bot (admin) | `{SUPPORT_BOT}/negronta` | Sudah ada |
| Daftar command dan fitur | - | 🔵 Belum diketahui apakah sudah ada |
| Testimoni | - | 🔵 Kontrak belum ada |
| Leaderboard Traktir | - | 🔵 Kontrak belum ada |
| Statistik pemakaian command | - | 🔵 Kontrak belum ada |

Setiap komponen yang memakai data API wajib punya state **loading**, **kosong**, dan **error** yang jelas, tanpa skeleton selamanya atau daftar kosong tanpa pesan.

### Dashboard admin (dibangun ulang)

- Status semua nomor bot dan aksi restart.
- Monitoring CPU dan RAM server.
- Manajemen user admin.
- 🔵 Open Question: apakah dashboard juga mengelola feedback, testimoni, dan Traktir? Sidebar lama pernah merencanakan `/sb/feedbacks` dan `/sb/traktir-leaderboard`.

**Login admin (tanpa register):**
- Usulan: **Firebase Authentication** untuk login, dan daftar akun yang boleh menjadi admin disimpan di **Firestore**. Password tidak disimpan sendiri di Firestore.
- Opsi SSO: login lewat **Stalwart** (OIDC). 🔵 Open Question: apakah Stalwart yang dipakai Suika Studio bisa menjadi OIDC provider, dan apakah Firebase perlu di-upgrade ke Identity Platform untuk provider OIDC kustom?
- Cadangan: username dan password, dilindungi Cloudflare (Turnstile di form login dan/atau Cloudflare Access di depan `/sb/*`).
- Halaman admin tidak diindeks mesin pencari (`noindex`, dikecualikan dari sitemap).

### Teknis

- **Framework:** Next.js (App Router) dengan `output: 'export'`, sehingga hasil build berupa file statis.
- **Styling:** Tailwind CSS. Flowbite, MUI, styled-components, dan Redux tidak dibawa.
- **Deploy:** tetap Cloudflare Pages lewat `.github/workflows/deploy-prod.yml`. Perlu diubah: folder output `dist` menjadi `out`, prefix env `VITE_*` menjadi `NEXT_PUBLIC_*`.
- **Data live** diambil di browser (client-side), karena tidak ada server.
- **SSR/ISR** tidak dipakai sekarang. Kalau nanti dibutuhkan, pakai adapter `@opennextjs/cloudflare`.
- **SEO:** metadata per halaman, OG image PNG 1200×630 per halaman, `sitemap.xml`, `robots.txt`, canonical dari `NEXT_PUBLIC_SITE_URL`.
- **Env:** `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPPORT_BOT_URL`, konfigurasi Firebase, ID Clarity. Semuanya tercatat di `.env.example`.
- Kode lama di `src/` diganti seluruhnya. Riwayatnya tetap ada di git.

---

## 6. Success Metrics

### Metrik primer

- **Metrik:** CTR CTA "Chat SuikaBot" = jumlah pengunjung unik yang mengklik CTA dibagi jumlah pengunjung unik.
- **Alat:** event klik dicatat di **Microsoft Clarity**. Cloudflare Web Analytics tidak mendukung custom event.
- **Baseline:** 🔵 belum ada (website sekarang tanpa analytics).
- **Target:** 🔵 ditetapkan setelah 2 minggu data pertama sejak rilis.

### Metrik sekunder

- Traffic dan halaman yang dikunjungi: **Cloudflare Web Analytics**.
- Heatmap, scroll depth, dan rekaman sesi: **Microsoft Clarity**.
- Kunjungan ke `/commands` dan `/status`.
- Pertumbuhan total pengguna bot dan pemakaian command: dari API backend.

### Guardrail

- Performa mobile: LCP di bawah 2,5 detik dan skor Lighthouse Performance mobile minimal 90. 🔶 Assumption: angka target umum, belum disepakati.
- Website tetap bisa dipakai saat API mati: CTA dan konten statis tetap tampil, dan section data menampilkan pesan error.
- 🔵 Open Question: Clarity memasang cookie. Perlu dicantumkan di Privacy Policy suikastd.dev, dan perlu diputuskan apakah butuh banner persetujuan.

---

## 7. User Stories & Requirements

### Epic hypothesis

Kami percaya bahwa website yang menjelaskan fitur SuikaBot, menampilkan status bot secara jujur, dan membuka chat dengan nomor yang online dalam satu klik akan menaikkan jumlah pengunjung yang mulai chat dengan bot, karena hambatan sekarang adalah ketidaktahuan soal fitur dan nomor aktif. Kami mengukurnya dari CTR CTA "Chat SuikaBot" dalam 30 hari setelah rilis.

### User stories

**Story 1: Chat langsung dengan nomor yang online**
Sebagai pengunjung, saya ingin satu tombol yang langsung membuka chat WhatsApp dengan bot yang aktif, supaya saya tidak perlu memilih nomor.
- [ ] Tombol "Chat SuikaBot" ada di hero, dan tetap terjangkau di mobile (misalnya di navbar).
- [ ] Saat diklik, tombol membuka WhatsApp dengan nomor yang online dari `web/suika-bot-list` dan teks pembuka terisi.
- [ ] Kalau semua nomor offline, muncul pesan singkat dengan link ke `/status` dan Channel WhatsApp, dan tidak ada nomor mati yang dibuka.
- [ ] Kalau API gagal, tombol tetap berfungsi dengan mengarahkan ke `/status`.
- [ ] Setiap klik tercatat sebagai event di Clarity.

**Story 2: Simulasi percakapan**
Sebagai calon pengguna, saya ingin melihat contoh percakapan dengan bot, supaya tahu cara kerjanya sebelum membuka WhatsApp.
- [ ] Animasi gelembung chat tampil di hero, dengan skenario dari data yang bisa diubah tanpa mengubah komponen.
- [ ] Dengan `prefers-reduced-motion`, tampil versi statis.
- [ ] Animasi tidak menggeser layout dan tidak menunda tampilnya CTA.

**Story 3: Statistik live**
Sebagai calon klien Suika Studio, saya ingin melihat angka pemakaian yang nyata, supaya yakin produk ini benar-benar dipakai.
- [ ] Menampilkan total pengguna, chat pribadi, grup, dan versi bot dari API.
- [ ] Loading dan error ditangani per angka, tanpa saling menimpa.
- [ ] Kalau API gagal, section menampilkan pesan, bukan angka 0.

**Story 4: Fitur unggulan di beranda**
Sebagai pengunjung, saya ingin melihat sekilas apa yang bisa dilakukan bot.
- [ ] Menampilkan beberapa kategori atau command unggulan dari API command.
- [ ] Ada link "Lihat semua command" ke `/commands`.

**Story 5: Daftar command lengkap** (`/commands`, 🔶)
Sebagai admin grup, saya ingin mencari command tertentu, supaya tahu cara memakainya di grup.
- [ ] Semua command dari API dikelompokkan per kategori.
- [ ] Ada pencarian berdasarkan nama atau deskripsi command, dan filter kategori.
- [ ] Setiap command menampilkan nama, deskripsi, contoh pemakaian, dan apakah bisa dipakai di chat pribadi dan/atau grup (🔵 tergantung field yang tersedia di API).
- [ ] Ada state kosong ("command tidak ditemukan") dan state error.

**Story 6: Status nomor bot** (`/status`)
Sebagai pengguna lama, saya ingin tahu nomor mana yang aktif sekarang.
- [ ] Menampilkan semua nomor: nama, status (online, offline, banned, backup), alasan, dan versi.
- [ ] Nomor ditampilkan dengan masking seperti sekarang. Tombol chat hanya aktif untuk nomor online.
- [ ] Ada keterangan waktu data terakhir dimuat. 🔵 Perlu dicek apakah API menyediakan waktu pembaruan.

**Story 7: Testimoni asli**
Sebagai calon pengguna, saya ingin membaca pengalaman pengguna lain.
- [ ] Data diambil dari API testimoni. Tidak ada data dummy di production.
- [ ] Kalau datanya kosong, section disembunyikan atau menampilkan ajakan memberi masukan, bukan skeleton.
- [ ] Carousel bisa dijeda dan dipakai dengan keyboard.

**Story 8: Leaderboard Traktir**
Sebagai penyumbang, saya ingin melihat nama saya di leaderboard.
- [ ] Menampilkan 10 penyumbang teratas dari API, dengan podium untuk 3 besar.
- [ ] Nominal ditulis dalam format Rupiah yang konsisten.
- [ ] Ada state kosong dan error.
- [ ] 🔵 Cara pengunjung memberi traktir (link pembayaran) belum ditentukan.

**Story 9: FAQ**
Sebagai pengguna baru, saya ingin jawaban cepat untuk pertanyaan umum.
- [ ] FAQ berbentuk accordion yang bisa dipakai dengan keyboard.
- [ ] Minimal menjawab: cara mulai chat, cara memasukkan bot ke grup, kenapa nomor bisa berganti, dan apakah bot gratis.
- [ ] Ditandai dengan structured data `FAQPage`.

**Story 10: Halaman brand guideline** (`/brand`)
Sebagai tim atau mitra, saya ingin acuan resmi pemakaian logo dan warna SuikaBot.
- [ ] Memuat logo (beserta file unduhan), palet warna dengan kode, tipografi, tone, dan contoh benar atau salah.
- [ ] Menyebut hubungan SuikaBot dengan Suika Studio.

**Story 11: SEO dan preview tautan**
Sebagai pengunjung yang menerima link SuikaBot di WhatsApp, saya ingin melihat preview yang jelas.
- [ ] Setiap halaman publik punya title, description, dan OG image PNG 1200×630.
- [ ] Ada `sitemap.xml` dan `robots.txt`. Halaman `/sb/*` tidak diindeks.
- [ ] Preview tampil benar di WhatsApp (dicek manual).

**Story 12: Analytics**
Sebagai pemilik produk, saya ingin tahu dari mana pengunjung datang dan apa yang mereka klik.
- [ ] Cloudflare Web Analytics aktif di semua halaman publik.
- [ ] Clarity aktif, dengan event klik CTA "Chat SuikaBot" dan klik nomor di `/status`.
- [ ] Analytics tidak dimuat di `/sb/*`. 🔶 Assumption.

**Story 13: Login admin**
Sebagai admin, saya ingin masuk ke dashboard dengan aman.
- [ ] Tidak ada halaman atau tombol register.
- [ ] Hanya akun yang ada di daftar admin di Firestore yang bisa masuk.
- [ ] Rute `/sb/*` mengalihkan ke `/sb/login` kalau belum login.
- [ ] Ada proteksi bot di form login (Turnstile) atau Cloudflare Access di depan `/sb/*`.

**Story 14: Dashboard admin**
Sebagai admin, saya ingin memantau dan me-restart bot.
- [ ] Menampilkan status semua nomor bot dan pemakaian CPU dan RAM.
- [ ] Tombol restart meminta konfirmasi dan menampilkan hasilnya (berhasil atau gagal).
- [ ] Bisa mengelola user admin.

### Constraints dan edge cases

- **Hosting statis:** tidak ada server. Semua data live diambil dari browser, sehingga API harus mengizinkan CORS dari domain website.
- **API mati atau lambat:** konten statis dan CTA tetap tampil. Setiap section data punya timeout dan pesan error.
- **Semua nomor offline atau banned:** lihat Story 1.
- **Data kosong** di awal comeback (testimoni, traktir): section tidak boleh tampil seperti rusak.
- **Mobile-first:** target layar 360 px ke atas. Tap target minimal 44 px.
- **Aksesibilitas:** kontras sesuai WCAG AA, fokus keyboard terlihat, alt text deskriptif, animasi menghormati `prefers-reduced-motion`.

---

## 8. Out of Scope

### Tidak termasuk rilis ini

- **Register admin:** akun admin dibuat manual.
- **URL shortener `/s/:code`:** tidak dibawa ke rewrite.
- **Converter (SupportList):** tidak dibawa.
- **Bahasa Inggris atau bilingual:** pengunjung utama berbahasa Indonesia.
- **Halaman Privacy Policy dan ToS sendiri:** cukup menaut ke https://suikastd.dev.
- **SSR/ISR:** static export sudah cukup untuk kebutuhan sekarang.
- **Perubahan backend API:** dikerjakan di repo backend. PRD ini hanya mencatat kebutuhannya.

### Untuk dipertimbangkan nanti

- Kelola testimoni, feedback, dan Traktir dari dashboard admin (🔵).
- Dukungan platform selain WhatsApp (API `total-identities/:platform` sudah memungkinkan).
- Login SSO Stalwart, kalau belum siap di rilis pertama.

---

## 9. Dependencies & Risks

### Dependensi

- **Backend SuikaBot (repo terpisah):** endpoint command, testimoni, Traktir, dan statistik command; CORS untuk domain website.
- **Firebase:** project untuk Authentication dan Firestore (daftar admin).
- **Stalwart:** dukungan OIDC, kalau SSO dipakai.
- **Cloudflare:** Pages (deploy), Web Analytics, dan Turnstile atau Access.
- **Microsoft Clarity:** project dan ID.
- **CI:** penyesuaian `deploy-prod.yml` dan `pr-check.yml` untuk Next.js.
- **Aset brand:** logo SuikaBot dalam format SVG dan PNG, keputusan tipografi, dan aset "by Suika Studio".

### Risiko dan mitigasi

| Risiko | Jenis | Mitigasi |
|---|---|---|
| Endpoint command, testimoni, atau Traktir belum siap saat frontend selesai | Feasibility | Definisikan kontrak JSON lebih dulu dan pakai mock di development. Section disembunyikan kalau endpoint belum ada. |
| Nomor bot diblokir WhatsApp | Value | CTA otomatis memilih nomor lain yang online. `/status` dan Channel menjelaskan pergantian nomor. |
| Data testimoni dan Traktir masih sedikit di awal comeback | Value | State kosong dirancang supaya tetap terlihat wajar. Pertimbangkan menyembunyikan section sampai ada minimal N data. |
| Cookie Clarity tidak sesuai kebijakan privasi | Viability | Perbarui Privacy Policy di suikastd.dev sebelum Clarity aktif. Putuskan perlu banner persetujuan atau tidak. |
| SSO Stalwart tidak bisa disambungkan ke Firebase | Feasibility | Pakai cadangan username dan password dengan Cloudflare Turnstile atau Access. |
| Klaim "gratis tanpa limit" berubah setelah comeback | Viability | Konfirmasi model pemakaian sebelum menulis copy final. |
| Hasil rewrite ke Next.js memakan waktu lebih lama dari perkiraan | Feasibility | Rilis bertahap: halaman publik dulu, dashboard admin sesudahnya. 🔶 Assumption: urutan rilis belum disepakati. |

---

## 10. Open Questions

| # | Pertanyaan | Owner | Deadline | Status |
|---|---|---|---|---|
| 1 | Daftar command: halaman `/commands` terpisah (rekomendasi) atau di beranda saja? | muhismail015 | Sebelum desain | Open |
| 2 | Apakah endpoint daftar command sudah ada? Bagaimana bentuk datanya (kategori, contoh, pribadi/grup)? | muhismail015 | Sebelum development | Open |
| 3 | Kontrak endpoint testimoni, Traktir, dan statistik pemakaian command | muhismail015 | Sebelum development | Open |
| 4 | Aturan memilih nomor kalau ada lebih dari satu yang online | muhismail015 | Sebelum development | Open |
| 5 | Tone final: santai, semi-formal, atau "santai tapi rapi" (rekomendasi) | muhismail015 | Sebelum copywriting | Open |
| 6 | Apakah tipografi Suika Studio dipakai di SuikaBot? | muhismail015 | Sebelum desain | Open |
| 7 | Path dan isi detail halaman brand guideline | muhismail015 | Sebelum desain | Open |
| 8 | Apakah SuikaBot versi comeback tetap gratis tanpa limit? | muhismail015 | Sebelum copywriting | Open |
| 9 | Command apa yang dipakai di skenario simulasi percakapan? | muhismail015 | Sebelum desain | Open |
| 10 | Apakah Stalwart bisa menjadi OIDC provider, dan apakah Firebase butuh Identity Platform? | muhismail015 | Sebelum development admin | Open |
| 11 | Apakah dashboard admin juga mengelola feedback, testimoni, dan Traktir? | muhismail015 | Sebelum development admin | Open |
| 12 | Cara pengunjung memberi traktir (link pembayaran) | muhismail015 | Sebelum development | Open |
| 13 | Cookie Clarity: update Privacy Policy suikastd.dev dan perlu banner persetujuan atau tidak | muhismail015 | Sebelum rilis | Open |
| 14 | Target angka CTR setelah 2 minggu data pertama | muhismail015 | Rilis + 2 minggu | Open |
| 15 | Siapa reviewer PRD ini? | muhismail015 | - | Open |
| 16 | Bot pesaing mana yang paling sering dibandingkan pengguna? | muhismail015 | - | Open |

---

## 11. PRD Self-Assessment

### Section terkuat

**Section 2 (Problem Statement) dan Section 5 (Solution Overview).** Masalahnya didasarkan pada audit kode yang bisa dicek baris per baris, dan solusinya mengikuti keputusan langsung dari pemilik produk: CTA chat otomatis, halaman `/status`, testimoni dan Traktir dipertahankan, Next.js, dan login admin.

### Section terlemah

**Section 3 (Personas) dan Section 6 (Metrics).** Belum ada riset pengguna maupun data pengunjung. Persona disusun dari pengetahuan pemilik produk, dan semua target metrik masih menunggu baseline.

### Asumsi teratas yang perlu divalidasi

| # | Asumsi | Section | Risiko kalau salah | Cara validasi |
|---|---|---|---|---|
| 1 | Pengguna WA umum adalah kelompok pengunjung terbesar | 3 | Prioritas copy dan desain salah sasaran | Bandingkan statistik chat pribadi vs grup dari API, lalu cek data Cloudflare Analytics setelah rilis |
| 2 | Halaman `/commands` terpisah lebih baik daripada daftar di beranda | 5 | Pengunjung tidak menemukan command | Pantau heatmap Clarity dan kunjungan ke `/commands` |
| 3 | Kurangnya info fitur dan nomor aktif adalah hambatan utama untuk mulai chat | 2, 7 | CTR tetap rendah walau website baru | Wawancara 5 pengguna lama dan baru, lalu bandingkan dengan rekaman sesi Clarity |
| 4 | Tone "santai tapi rapi" cocok untuk semua persona | 5 | Terasa terlalu kaku atau terlalu main-main | Uji copy hero ke beberapa pengguna dari grup sirkel dan satu kenalan Suika Studio |

### Langkah berikutnya

Jawab Open Question #2 dan #3 (kontrak endpoint API command, testimoni, dan Traktir). Bagian terbesar website bergantung pada data itu, dan jawabannya menentukan apakah frontend bisa langsung memakai data asli atau perlu mock dulu.
