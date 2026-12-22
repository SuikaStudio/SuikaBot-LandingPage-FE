# Desain: Data "Apa kata mereka" dan Leaderboard Traktir dari Spreadsheet

- **Tanggal:** 2026-12-22
- **Branch:** `dev`
- **Dasar:** diskusi 2026-12-22, [desain website publik](2026-12-11-suikabot-website-publik-design.md), [PRD](../../PRD.md) open question #3, #11

## 1. Tujuan dan alasannya

Section testimoni ("Apa kata mereka") dan Leaderboard Traktir sekarang mengambil data di browser dari `/web/testimonials` dan `/web/traktir-leaderboard`. Backend SuikaBot belum ada, jadi di production dua section ini selalu kosong. Datanya sebenarnya sudah ada di Google Spreadsheet "Suika Bot" (tab Feedback v1, Feedback v2, Traktir) yang diisi bot.

Desain ini membawa data spreadsheet ke situs sebagai **data statis saat build**:
- Isi testimoni dan leaderboard ada di HTML, jadi terbaca mesin pencari dan tanpa request tambahan di browser.
- Pemilik mengkurasi di spreadsheet dan menentukan sendiri kapan data dipublikasikan, lewat tombol di spreadsheet.
- Data pribadi (nomor HP, chatId, ID transaksi yang memuat nomor HP) tidak pernah keluar dari Google.

## 2. Goals, non-goals, anti-goals

**Goals**
- Pemilik menandai feedback yang layak tampil, menekan "Publikasikan", dan beberapa menit kemudian situs production memuat data itu.
- Leaderboard Traktir menampilkan 10 donatur teratas dari transaksi `Settlement`.
- Bentuk data sama dengan tipe `Testimonial` dan `Traktir` yang sudah ada, supaya nanti bisa pindah ke backend tanpa mengubah komponen.

**Non-goals**
- Backend API, dashboard admin, atau database.
- Data live yang berubah tanpa publikasi.
- Tab Feedback Spam.
- Mengubah tampilan dua section, di luar yang diperlukan untuk menerima data lewat props.

**Anti-goals**
- Nomor HP, chatId, groupId, atau kolom ID Traktir muncul di JSON publik, HTML, atau log CI.
- Feedback yang tidak dikurasi (bug report, spam, kata kasar) tampil otomatis.
- Data mock tampil di production.
- Gagal fetch saat build membuat situs production kosong. Situs lama harus tetap jalan.
- Setiap publikasi data membuat tag atau GitHub Release baru.

## 3. Batasan

- Hosting Cloudflare Pages, `output: 'export'`, tanpa server saat runtime.
- Deploy lewat GitHub Actions. `deploy-prod.yml` (push ke `main`) menjalankan job versioning dan membuat release.
- Header spreadsheet berbeda antara v1 dan v2. Format waktu juga beda: v1 `2024-09-22 21:21:28`, v2 ISO `2025-04-20T12:52:40...`.
- Ada sel nyasar di luar tabel (misalnya Traktir!I4 berisi `220600`).

## 4. Pendekatan yang dipertimbangkan

| Pendekatan | Ringkas | Hasil |
|---|---|---|
| **Apps Script + tombol Publikasikan** | Apps Script di spreadsheet menyaring data, membekukan hasilnya, menyajikannya lewat Web App, lalu memicu GitHub Actions | **Dipilih.** Tanpa service account Google Cloud, data pribadi tetap di Google, publikasi atas kendali pemilik |
| Script build membaca Sheets API + cron | `prebuild` membaca sheet pakai service account, menyaring di repo | Ditolak: perlu setup GCP, data mentah lewat runner CI |
| Cron + commit JSON kalau berubah | Workflow terjadwal commit snapshot | Ditolak: commit bot, testimoni yang dihapus tetap ada di history git |
| Backend SuikaBot | Endpoint API dengan cache | Belum bisa, backend belum ada. Kontrak tetap dijaga supaya bisa pindah nanti |

## 5. Perubahan di spreadsheet (dikerjakan pemilik)

Script membaca kolom **berdasarkan teks header di baris 1**, bukan huruf kolom.

**Feedback v1 dan Feedback v2**
- `Status`: dijadikan dropdown dengan nilai `Tampil`. Hanya baris `Tampil` yang dipublikasikan.
- `NamaTampil` (kolom baru): opsional, mengganti nama yang tampil.

**Traktir**
- `NamaTampil` (kolom baru): opsional, mengganti nama donatur.
- `Sembunyikan` (kolom baru, checkbox): baris yang dicentang tidak ikut dihitung.

**Tab `_publikasi`**: dibuat otomatis oleh script, disembunyikan. Isinya JSON terakhir yang dipublikasikan dan waktunya.

## 6. Alur

1. Pemilik mengkurasi `Status`, `NamaTampil`, dan `Sembunyikan`.
2. Menu **SuikaBot → Pratinjau**: dialog berisi daftar testimoni dan top 10 Traktir yang akan tampil. Tidak mengubah apa pun.
3. Menu **SuikaBot → Publikasikan**:
   1. Bentuk JSON (aturan di bagian 7).
   2. Cek pengaman: kalau ada string yang cocok dengan pola nomor HP (`(\+?62|0)8\d{7,}`, juga dengan spasi atau strip) atau `@c.us`/`@g.us`, publikasi dibatalkan dan baris penyebabnya ditampilkan.
   3. Simpan ke `_publikasi` beserta `published_at`.
   4. `POST https://api.github.com/repos/SuikaStudio/SuikaBot-LandingPage-FE/dispatches` dengan `event_type: site-data-published`. Token diambil dari Script Properties `GITHUB_TOKEN`.
   5. Tampilkan hasilnya: berhasil, atau pesan error dari GitHub.
4. **Web App `doGet`** menyajikan isi `_publikasi` apa adanya. Tidak pernah membaca tab sumber secara langsung, jadi kurasi yang belum selesai tidak ikut ter-build. Kalau belum pernah publikasi, kembalikan data kosong yang valid.
5. **Workflow `publish-data.yml`** (`repository_dispatch: site-data-published` dan `workflow_dispatch`): checkout `main`, install, lint, typecheck, test, buat `.env` sama seperti `deploy-prod.yml`, build, jalankan assert production yang sama, lalu deploy ke Cloudflare Pages branch `main`. Tanpa versioning dan tanpa release. Pakai concurrency group `pages-prod` yang sama dengan `deploy-prod.yml`.
6. **Build (`prebuild`)** mengambil JSON dari `SITE_DATA_URL`, memvalidasi dengan `parseTestimonials` dan `parseTraktir`, lalu menulis snapshot yang dibaca halaman saat build.
7. Push biasa ke `main` dan `dev` juga menjalankan prebuild yang sama, jadi selalu memakai data terakhir yang dipublikasikan.

## 7. Aturan data

**Testimoni** (output: `Testimonial[]`)
- Sumber: baris Feedback v1 dan v2 dengan `Status` = `Tampil` (trim, tidak peka huruf besar).
- `id`: v2 memakai kolom `ID`. v1 memakai hash pendek dari `Time` + `MsgSource`, supaya stabil antar publikasi dan tidak memuat nomor HP.
- `name`: `NamaTampil` kalau diisi. Kalau tidak, nama disingkat: kata pertama + inisial kata kedua dan titik ("Gabriel Nauly T." → "Gabriel N."). Satu kata tetap apa adanya. Nama kosong atau hanya tanda baca jadi "Suikahabat".
- `label`: "Grup <nama>" kalau nama grup diketahui (kolom `NamaGrup`, lalu `groupName` di JSON `ExtraInfo`; nilai "-" atau "None" dianggap kosong). Kalau tidak, "Pengguna grup" atau "Chat pribadi" dari akhiran `MsgSource` (v1) atau `chatId` di `ExtraInfo` (`@g.us`/`@c.us`). Kalau tidak bisa ditentukan, `null`.
- `message`: kolom `Message` apa adanya (di-trim).
- `created_at`: ISO 8601 dari kolom `Time`. Waktu v1 tanpa zona dianggap WIB (UTC+7).
- Diurutkan dari yang terbaru, maksimal 30.

**Traktir** (output: `Traktir`)
- Sumber: baris dengan `Status` = `Settlement` dan `Sembunyikan` tidak dicentang.
- Dikelompokkan per `Phone` yang dinormalisasi (hanya digit, awalan `0` jadi `62`). Pengelompokan hanya terjadi di Apps Script.
- `name` per kelompok: `NamaTampil` dari baris terbaru yang mengisinya, lalu `Nama` dari baris terbaru yang bukan "Anonim" dan tidak kosong, lalu "Anonim". Donatur anonim tetap tampil kalau masuk 10 besar.
- `total_amount`: jumlah `Amount`. `count`: jumlah transaksi.
- Diurutkan berdasarkan `total_amount` (besar ke kecil). Kalau seri, yang lebih dulu mencapai total itu (berdasarkan `createdAt` transaksi terakhirnya) di atas. Ambil 10 teratas dan beri `rank` 1–10.
- `updated_at`: waktu publikasi.

**Bentuk respons Web App**
```json
{
  "published_at": "2026-12-22T10:00:00Z",
  "testimonials": [{ "id": "...", "name": "...", "label": "Chat pribadi", "message": "...", "created_at": "..." }],
  "traktir": { "updated_at": "...", "items": [{ "rank": 1, "name": "...", "total_amount": 100000, "count": 1 }] }
}
```

## 8. Perubahan di repo

- `apps-script/` berisi kode Apps Script (`Code.gs`, `appsscript.json`) dan README cara pasang. Fungsi penyaring ditulis murni (tanpa `SpreadsheetApp`) supaya bisa dites dengan Vitest.
- `scripts/fetch-site-data.ts` dipanggil dari `prebuild` bersama `fetch-commands.ts`.
  - `SITE_DATA_URL` diisi dan fetch gagal atau bentuknya tidak valid: **build gagal** (exit 1), supaya deploy lama tetap live.
  - `SITE_DATA_URL` kosong: pakai snapshot yang di-commit, yang isinya data kosong.
- `src/data/site-data.snapshot.json` di-commit dengan isi kosong. File ini ditimpa saat build di CI. Isi hasil build lokal tidak boleh di-commit (perlu dicatat di README).
- `page.tsx` membaca snapshot saat build dan mengirim data sebagai props ke `Testimonials` dan `TraktirLeaderboard`. Dua komponen itu tidak lagi fetch di browser. State loading dan error dihapus, state kosong tetap ada.
- Di `next dev` tanpa `SITE_DATA_URL`, tampilkan mock dari `src/mocks/` seperti sekarang. Build production tidak boleh memuat mock, dan pengecekan di `deploy-prod.yml` tetap berlaku.
- `getTestimonials` dan `getTraktir` di `client.ts` tidak dipakai lagi. Hapus berikut tesnya, tapi simpan parser dan tipenya.
- `.github/workflows/publish-data.yml` baru (bagian 6, langkah 5).
- README: variabel `SITE_DATA_URL`, alur publikasi, dan setup Apps Script.

## 9. Setup oleh pemilik (sekali)

1. Tambah kolom dan dropdown di spreadsheet (bagian 5).
2. Salin kode `apps-script/` ke Extensions → Apps Script di spreadsheet.
3. Buat GitHub fine-grained token untuk repo ini dengan izin **Contents: Read and write**. Simpan di Apps Script → Project Settings → Script Properties dengan nama `GITHUB_TOKEN`.
4. Deploy sebagai Web App (Execute as: Me, Who has access: Anyone). Salin URL-nya.
5. Simpan URL itu di GitHub → Settings → Environments (`production` dan `staging`) → Variables sebagai `SITE_DATA_URL`.
6. Kurasi beberapa baris, lalu Pratinjau dan Publikasikan. Cek tab Actions dan situs production.

## 10. Diserahkan ke builder

- Gaya dialog Pratinjau (HTML sederhana di `HtmlService` sudah cukup).
- Cara menjalankan tes fungsi Apps Script di Vitest (misalnya fungsi murni di file terpisah yang juga disalin ke Apps Script).
- Panjang hash id v1, asal stabil dan tanpa nomor HP.
