# Apps Script untuk testimoni dan Traktir

Kode di folder ini dipasang di spreadsheet SuikaBot. Script menyaring tab Feedback v1, Feedback v2, dan Traktir menjadi JSON tanpa data pribadi, lalu memicu build ulang website lewat tombol Publikasikan.

File:

- `Logic.js`: fungsi penyaring murni, dites lewat Vitest.
- `Code.js`: menu, Pratinjau, Publikasikan, dan Web App.
- `appsscript.json`: manifest (V8, zona waktu Asia/Jakarta, izin).

## 1. Siapkan kolom di spreadsheet

Script membaca kolom dari teks header di baris 1, jadi urutan kolom bebas. Kolom yang belum ada dianggap kosong.


Tab Feedback v1 dan Feedback v2:

- `Status`: buat dropdown dengan nilai `Tampil`. Hanya baris `Tampil` yang dipublikasikan.
- `NamaTampil`: opsional. Kalau diisi, nama ini dipakai menggantikan nama dari pengguna.
- `NamaGrup`: opsional. Nama grup yang tampil di bawah nama, misalnya "Grup Boboiboy fan's". Kalau kosong, dipakai `groupName` dari `ExtraInfo` (Feedback v2). Kalau dua-duanya kosong, labelnya "Pengguna grup" atau "Chat pribadi". Isi `NamaGrup` juga untuk mengganti nama grup yang kurang pantas. Nama grup yang memakai simbol hias atau huruf di luar huruf Latin (misalnya "ꕤ ⸝ chat'ɯıɹɓ") otomatis diganti label bawaan; emoji tetap boleh. Huruf gaya seperti 𝐁 diubah jadi huruf biasa.

Tab Traktir:

- `NamaTampil`: opsional. Nama ini berlaku untuk semua baris donatur yang sama (dikenali dari nomor HP), jadi cukup isi di salah satu baris.
- Baris dengan `Phone` kosong tidak dihitung.
- Di tab Traktir ada nilai nyasar di sel I4 (di luar tabel). Hapus dulu sebelum menambah kolom baru, kalau tidak bisa terbaca sebagai nilai `NamaTampil`.
- `Sembunyikan`: kolom checkbox. Ini berlaku per transaksi, jadi centang semua baris milik donatur kalau ingin menyembunyikannya sepenuhnya.

## 2. Pasang kode

1. Di spreadsheet, buka Extensions, lalu Apps Script.
2. Buat dua file script bernama `Logic` dan `Code`, lalu salin isi `Logic.js` dan `Code.js` ke masing-masing.
3. Buka Project Settings, centang "Show appsscript.json manifest file in editor", lalu ganti isi `appsscript.json` dengan file dari folder ini.
4. Simpan, muat ulang spreadsheet. Menu SuikaBot muncul di bilah menu.
5. Pratinjau atau Publikasikan yang pertama meminta otorisasi. Kalau muncul "Google hasn't verified this app", klik Advanced, lalu Go to project (unsafe). Aman, karena ini script milikmu sendiri.

## 3. Isi GitHub token

1. Di GitHub, buat fine-grained personal access token untuk repo `SuikaStudio/SuikaBot-LandingPage-FE` dengan izin Contents: Read and write.
2. Di Apps Script, buka Project Settings, bagian Script Properties, lalu tambahkan properti `GITHUB_TOKEN` berisi token tadi.

Token hanya disimpan di Script Properties. Jangan menaruhnya di sel spreadsheet atau di kode.

Fine-grained token punya masa berlaku. Kalau Publikasikan melaporkan kode 401, buat token baru lalu ganti isi `GITHUB_TOKEN`. Kalau repo dimiliki organisasi, token mungkin perlu disetujui organisasinya dulu.

## 4. Deploy Web App

1. Klik Deploy, New deployment, pilih tipe Web app.
2. Execute as: Me. Who has access: Anyone.
3. Salin URL Web App, lalu buka di jendela private/incognito. Pastikan yang tampil JSON, itu tanda akses "Anyone" sudah benar.
4. Di GitHub, buka Settings, Environments, lalu untuk `production` dan `staging` tambahkan variabel `SITE_DATA_URL` berisi URL itu.

Setiap kali kode berubah, deploy ulang lewat Manage deployments, Edit, New version. Dengan begitu URL tetap sama dan `SITE_DATA_URL` tidak perlu diganti.

## 5. Dipakai sehari-hari

1. Atur `Status`, `NamaTampil`, dan `Sembunyikan` di spreadsheet.
2. Buka menu SuikaBot, Pratinjau, untuk melihat apa yang akan tampil. Langkah ini tidak mengubah apa pun.
3. Buka menu SuikaBot, Publikasikan. Kalau ada teks yang mirip nomor HP, publikasi dibatalkan dan teksnya ditampilkan supaya bisa diperbaiki.
4. Cek tab Actions di GitHub dan website production setelah beberapa menit.

Web App hanya menyajikan hasil publikasi terakhir di tab `_publikasi` (tersembunyi). Perubahan di spreadsheet baru ikut ke website setelah Publikasikan dijalankan.
