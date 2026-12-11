# Laporan Delivery Gate: website publik SuikaBot

Tanggal: 2026-12-11. Branch `core/rewrite/init`, HEAD `ea27a16`. Mode antislop: DURING. Verifikator hanya melaporkan, tidak mengubah kode aplikasi. Setiap FAIL diserahkan ke fix wave.

## Ringkasan

- Lint, typecheck, 154 tes, dan build sukses.
- Ada 6 FAIL di tabel utama (lihat bagian "FAIL untuk fix wave").
- Lighthouse: tidak diukur.
- Tidak ada API asli. Dua setup dipakai: (1) build produksi dengan `NEXT_PUBLIC_API_URL=http://127.0.0.1:9` (tidak terjangkau) disajikan dengan `serve`; (2) `npm run dev` dengan mock dari `src/mocks/` (kondisi di `src/lib/api/client.ts`: `config.isDev` dan `apiUrl` kosong). Tambahan: build produksi lain dengan API palsu yang selalu membalas 404, untuk melihat state kosong testimoni dan traktir (di dev, 404 jatuh ke mock, jadi state kosong hanya bisa dilihat di build produksi).
- Lebar uji: 1280 px dan 360 px. Semua server yang saya jalankan sudah dihentikan lewat PID.

## Tabel PASS/FAIL

| # | Item | Hasil | Bukti |
|---|---|---|---|
| 1 | `npm run lint` | PASS | Keluar tanpa error. |
| 2 | `npm run typecheck` | PASS | `tsc --noEmit` bersih. |
| 3 | `npm test` | PASS | 23 file, 154 tes lulus. |
| 4 | `npm run build` (API tidak terjangkau) | PASS | 12 halaman statis; prebuild jatuh ke snapshot commands dengan pesan jelas. |
| 5 | R-02 em dash | PASS | pencarian karakter em dash (U+2014) di `src` lewat grep kosong. |
| 6 | R-03 mobile | FAIL | Tidak ada scroll horizontal (lihat baris 21), tetapi tautan footer "Suika Studio" berukuran 94x21 px di 360 px (di bawah target 44 px). Elemen: `src/components/layout/Footer.tsx`, tautan "by Suika Studio". Semua kontrol lain minimal 44 px (tombol Menu 44x44). |
| 7 | R-17 angka tanpa sumber | PASS | Build produksi tanpa API: bagian statistik menampilkan "Statistik belum bisa dimuat", tanpa angka dan tanpa 0. Angka 30/20/10 hanya muncul di dev dari mock. |
| 8 | R-18 testimoni fiktif | PASS | Build produksi: error menampilkan "Testimoni belum bisa dimuat."; API 404 menampilkan state kosong "Kirim .feedback di SuikaBot...". Tidak ada nama atau avatar. Catatan: lihat baris 15 untuk mock yang ikut terbawa di bundle. |
| 9 | R-23 aset tanpa konfirmasi | PASS | Logo berasal dari file pemilik (ledger R1/R8). Tidak ada avatar atau foto orang. |
| 10 | R-24 navbar | PASS | Commands dan Status membuka halaman yang ada (`/commands/`, `/status/`), menu mobile juga. |
| 11 | R-25 kontras | PASS | Label hero `#3f5d2e` di atas latar aura: rasio terukur 5,69:1 pada piksel latar tergelap (1280 dan 360 px); `contrast-check.py` `#3f5d2e` vs `#ecece2` = 6,27:1. Hanya elemen ini yang diukur satu per satu. |
| 12 | R-26 kontrol tanpa fungsi | PASS | Semua kontrol di Step 2 berfungsi (lihat log klik). |
| 13 | R-27 state kosong/loading/error | FAIL | Bagian "Nomor bot" di beranda (`src/components/home/BotSummary.tsx`) saat API mati hanya menampilkan tautan "Lihat status semua nomor", tanpa teks error atau empty. Bagian lain (statistik, testimoni, traktir, status) punya state error dengan tombol "Coba lagi". |
| 14 | R-28 FAQ | PASS | 10 pertanyaan, semuanya soal SuikaBot (nomor ganti, bot mati, traktir, feedback, privasi). |
| 15 | R-38/C-5 data karangan di produksi | FAIL | `out/` memuat fixture mock: "Bot Contoh", "Contoh Pengguna", "testimoni contoh", `6281200000001`, "Contoh alasan", `mock_1` di `out/_next/static/chunks/1fsj2d9g-l2u-.js`, `0-8fjj4udjmo_.js`, `1zn3tfdrnl0zi.js`. Tidak dipanggil saat runtime produksi (`config.isDev` salah), tetapi terkirim ke pengguna sebagai chunk. Sumber: `src/lib/api/client.ts` memakai `config.isDev` (getter) sehingga bundler tidak membuang `import('@/mocks/...')`. Kata "Contoh" di `CommandCard.tsx` dan `ChatSimulation.tsx` adalah copy sah, bukan mock. |
| 16 | R-32 keyboard dan fokus | FAIL | Tab dari atas ke bawah (30 langkah, 1280 px): urutan logis, setiap kontrol punya outline solid 2 px `#3f5d2e`. Enter dan Escape bekerja. Namun setelah dialog "Semua nomor tidak aktif" ditutup (Escape maupun "Tutup"), `document.activeElement` adalah `body`, fokus tidak kembali ke tombol pemicu. Kemungkinan penyebab: tombol di-disable selama `pending` (`src/components/cta/useChatOpener.tsx`, `OpenChatButton.tsx`) sehingga fokusnya hilang. |
| 17 | R-33 patch lewat skrip eksternal | PASS | Semua fitur ada di sumber (`src/`). |
| 18 | R-34 toggle tema | PASS | Tidak ada toggle tema, tidak berlaku. |
| 19 | R-35 dijalankan dan diklik | PASS | Build dan dev dijalankan; log klik di bawah. |
| 20 | R-36 klaim fabrikasi | PASS | Tidak ada klaim keamanan, performa, atau pelanggan. Catatan minor lama: judul statistik "Dipakai orang sungguhan" tetap tampil walau data gagal dimuat. |
| 21 | Scroll horizontal 360 px | PASS | `scrollWidth` = `clientWidth` = 360 di `/`, `/commands/`, `/status/`, 404, di build produksi dan dev. 1280 px juga 1280. |
| 22 | R-39 aksesibilitas dan gerak | PASS | `lang="id"`, `<title>` per halaman, landmark `nav`, viewport tanpa pembatas zoom. Dengan `prefers-reduced-motion` aktif: 0 animasi berjalan, simulasi chat menampilkan semua 6 pesan statis. Tombol "Jeda animasi" dan "Jeda carousel" ada dan berganti label. Catatan minor lama: tombol jeda tetap tampil saat reduced motion. |
| 23 | R-40 performa | PASS | Logo di navbar memakai `priority`; tidak ada angka performa yang diklaim. |
| 24 | C-2 kontrol tanpa fungsi | PASS | Lihat baris 12. |
| 25 | C-5 klaim keliru | FAIL | Saat API tidak terjangkau, klik "Chat SuikaBot" membuka dialog berjudul "Semua nomor SuikaBot sedang tidak aktif". Itu mengklaim semua nomor mati padahal yang gagal adalah pengambilan data. Elemen: `src/components/cta/NoBotDialog.tsx` dan jalur `out.kind === 'error'` di `useChatOpener.tsx`. |
| 26 | SEO: canonical halaman utama (spec 6.12) | FAIL | `out/index.html` tidak memuat `<link rel="canonical">`; `/commands/` dan `/status/` memilikinya. Elemen: `src/app/layout.tsx` atau `src/app/page.tsx` (metadata `alternates.canonical`). |
| 27 | Build produksi: robots, sitemap, OG | PASS | `robots.txt` `Allow: /` dengan `Sitemap: https://bot.suikastd.dev/sitemap.xml`; sitemap memuat 3 URL; tidak ada "localhost" di HTML, txt, xml; `out/opengraph-image` PNG 1200x630; `_headers` menetapkan `image/png`. |

Jumlah di tabel utama: PASS 21, FAIL 6 (baris 6, 13, 15, 16, 25, 26). Blok 2 (Purpose-Gate) dan Blok 3 (Liveliness) adalah penilaian desain, tidak dinilai dalam verifikasi browser ini dan tidak dihitung. Lighthouse: tidak diukur.

## FAIL untuk fix wave

1. Footer: tautan "Suika Studio" 94x21 px (R-03), `src/components/layout/Footer.tsx`.
2. `BotSummary` tanpa teks error/empty saat API mati (R-27), `src/components/home/BotSummary.tsx`.
3. Fixture mock ikut ke `out/` (R-38), `src/lib/api/client.ts` (gunakan pengecekan `process.env.NODE_ENV` literal agar cabang dev dibuang saat build).
4. Fokus tidak kembali ke pemicu setelah dialog ditutup (R-32), `useChatOpener.tsx` / `OpenChatButton.tsx` / `NoBotDialog.tsx`.
5. Dialog menyebut "semua nomor tidak aktif" saat error jaringan (C-5), `NoBotDialog.tsx`.
6. Canonical halaman utama hilang, `src/app/layout.tsx` atau `src/app/page.tsx`.

## Hasil cek tertunda dari ledger

| Cek | Hasil | Bukti |
|---|---|---|
| Kontras label hero di atas aura | PASS | 5,69:1 (lihat baris 11), diukur dari screenshot di 360 dan 1280 px. |
| Kotak chat `h-[320px]` memotong bubble menu di 360 px | PASS dengan catatan | Saat bubble menu muncul, ia utuh (tinggi 273 px, posisi 35 sampai 308 px dalam kotak 320 px). Pesan berikutnya (gambar dan stiker) mendorongnya ke atas sehingga bagian atas terpotong, seperti chat sungguhan. Tampil utuh sekitar satu detik per siklus (sampling 1 detik). Perlu keputusan pemilik bila ingin lebih lama. |
| Dialog: Escape | PASS | Escape dan tombol "Tutup" menutup dialog. |
| Dialog: fokus kembali ke pemicu | FAIL | Lihat baris 16; fokus jatuh ke `body`. Fokus awal dialog sudah berada di dalam dialog. |
| `window.open` setelah `await` | PASS di Chromium, iOS Safari belum diuji | Di dev (mock), klik asli membuka tab baru ke `wa.me/6281200000001?text=.menu` (dialihkan ke `api.whatsapp.com`), tidak diblokir. Batas tunggu kode 3 detik, di bawah masa aktivasi pengguna Chromium. iOS Safari lebih ketat dan tidak bisa diuji di sini: perlu cek manual di perangkat. |
| `out/` bebas nama mock | FAIL | Lihat baris 15. |

## Log klik

Notasi: P = build produksi dengan API tidak terjangkau (setup 1), D = dev dengan mock (setup 2). Hasil identik di 1280 dan 360 px kecuali dicatat. Tidak semua kombinasi bisa dilakukan di setup 2 (mis. state error hanya di P, data hanya di D).

| Elemen | Setup | 1280 px | 360 px |
|---|---|---|---|
| Logo navbar | P, D | menuju `/` | idem |
| Navbar Commands, Status | P, D | menuju `/commands/`, `/status/` | lewat menu mobile, sama |
| Tombol Menu | P | tidak ada (desktop) | terbuka (`aria-expanded=true`), Escape menutup, klik tautan menutup dan navigasi |
| "Chat SuikaBot" navbar | P | dialog tidak ada nomor terbuka | idem |
| "Chat SuikaBot" navbar | D | `window.open` ke `https://wa.me/6281200000001?text=.menu`, `_blank`, `noopener` | idem |
| "Chat SuikaBot" hero | P, D | P dialog; D `wa.me/6281200000001?text=.menu` | idem |
| "Chat SuikaBot" halaman status (navbar) | D | `wa.me/6281200000001?text=.menu` | tidak diulang |
| Tautan "Chat Bot Contoh Satu di WhatsApp" (status) | D | href `https://wa.me/6281200000001?text=.menu`, `_blank`, `rel=noopener` | tidak diulang |
| Dialog tidak ada nomor: buka | P | terbuka, fokus di dalam dialog | terbuka |
| Dialog: Escape | P | menutup (fokus ke body, lihat FAIL) | menutup |
| Dialog: "Tutup" | P | menutup | tidak diulang |
| "Kirim feedback" (state kosong testimoni) | build 404 | dialog terbuka (bot tidak termuat) | idem |
| "Traktir SuikaBot" | D | `wa.me/6281200000001?text=.traktir` | idem |
| "Traktir SuikaBot" | build 404 | dialog terbuka | idem |
| "Lihat commands", "Lihat semua command" | P | menuju `/commands/` (href dicek) | href dicek |
| Jeda/Lanjutkan animasi | P, D | label berganti, animasi chat berhenti | idem |
| Carousel Sebelumnya/Berikutnya/Jeda | D | 1/2 dan 2/2 berganti, label jadi "Putar carousel" | idem |
| "Coba lagi" statistik | P | klik jalan, tetap error (API mati) | tidak diulang |
| Accordion FAQ | P | 3 item dibuka, `details.open` benar | D: item 6 dibuka |
| `/commands`: pencarian "stick" | P | 1 dari 5, URL `?q=stick` | tidak diulang |
| `/commands`: pencarian "zzzz" | P | "Command tidak ditemukan" dengan "Hapus filter" | tidak diulang |
| `/commands`: filter kategori Tools, tempat Grup, "Semua kategori" | P | URL ikut berubah, `aria-pressed` benar | tidak diulang |
| "Hapus filter" | P | input dan URL bersih, 3 grup tampil | tidak diulang |
| Buka kartu "Lihat detail" | P | detail dan "Tutup detail" tampil | tidak diulang |
| "Salin" | P | label jadi "Tersalin" | D: "Tersalin" |
| "Coba di WhatsApp" | P | dialog (API mati) | tidak diulang |
| "Coba di WhatsApp" p dan .sticker | D | `wa.me/6281200000001?text=p` dan `?text=.sticker` | tidak diulang |
| `/commands` daftar saat API mati | P | 5 command dari snapshot tampil | idem |
| `/status` "Muat ulang" | P | klik jalan, tetap error | D: jam "Diperbarui" berubah 09.21 ke 09.22 |
| `/status` "Coba lagi" | P | klik jalan, tetap error | tidak diulang |
| `/status` tautan "Channel SuikaBot" | P | `https://www.whatsapp.com/channel/...`, `_blank` | idem |
| Footer: Suika Studio, Channel WhatsApp, GitHub, Privacy, Terms | P | href: `https://suikastd.dev`, `whatsapp.com/channel/0029VaNiu6g3bbV7077Sb429`, `https://github.com/SuikaBot`, `suikastd.dev/privacy-policy#suika-bot`, `.../terms-of-service#suika-bot`; semua `target=_blank`, `rel="noopener noreferrer"` | idem (tap target Suika Studio kecil) |
| Halaman 404 (`/nonexistent`) | P, D | judul "Halaman tidak ditemukan", "Ke beranda", "Chat SuikaBot" tampil | tanpa overflow |
| Tab-order walk | P | 30 langkah, fokus selalu terlihat, urutan logis | tidak diulang |

Catatan tambahan: satu klik "Chat SuikaBot" tanpa stub (setelah navigasi, stub hilang) membuka tab nyata ke `wa.me`, yang dialihkan ke `api.whatsapp.com`; tab itu langsung ditutup.

## Error console

`agent-browser errors` dan `agent-browser console` kosong di semua halaman build produksi (1280 dan 360 px). Di dev hanya ada log info bawaan ("Download the React DevTools", HMR, Fast Refresh); tidak ada error. Catatan: kegagalan fetch ke API tidak terjangkau tertangkap kode dan menjadi state error, jadi tidak muncul sebagai error console di alat ini.

## Hal yang masih menunggu pemilik

Spec bagian 8:

1. File logo SuikaBot, plus gambar dan stiker untuk simulasi chat (konfirmasi aset final).
2. Daftar command tambahan, penjelasan tiap opsi (`--brat`, `--nowm`, `--quality`, dll.), dan apakah tiap command bisa di chat pribadi dan grup.
3. Nama persis perintah traktir (`.traktir` atau `.donate`) dan perintah hapus data `.ai`. Tombol Traktir sekarang mengirim `.traktir`.
4. Field `suikaActive` di API saat ini (perlu `bot_id` dan `status`).
5. Apakah API bisa diakses dari server GitHub Actions (pembaruan command harian). Bila tidak, build memakai snapshot yang di-commit.
6. Commit `package-lock.json` atau tidak (sekarang di-`.gitignore`).
7. Pembaruan Privacy Policy di suikastd.dev untuk Clarity, Cloudflare Web Analytics, dan penyimpanan chat `.ai`.

Item CI untuk pemilik:

- Buat GitHub environment `preview` dengan variable `PREVIEW_SITE_URL`, dan sediakan secret Cloudflare untuk environment itu.
- Cron `rebuild-data` berjalan dari default branch, jadi file workflow harus ada di default branch, dan aturan branch pada environment (mis. `production`) harus mengizinkannya.
- Setelah deploy pertama, pastikan gambar OG disajikan sebagai `image/png` (file tanpa ekstensi, diatur lewat `public/_headers`).
- Cek pratinjau link WhatsApp di URL preview untuk `/`, `/commands`, `/status`.

Tambahan dari verifikasi: tes manual `window.open` setelah tunggu data di iOS Safari, dan review copy final oleh pemilik.
