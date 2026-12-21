<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/suikabot-horizontal-dark.webp">
    <img src="public/brand/suikabot-horizontal.png" alt="SuikaBot" width="320">
  </picture>
</p>

# SuikaBot Landing Page

Website resmi [SuikaBot](https://bot.suikastd.dev), bot WhatsApp dari Suika Studio. Situs statis (Next.js export) yang di-deploy ke Cloudflare Pages.

## Halaman

| Path | Isi |
|---|---|
| `/` | Hero dengan simulasi chat, fitur, cara pakai, statistik, testimoni, leaderboard traktir, status bot, FAQ |
| `/commands/` | Daftar command dengan pencarian dan filter kategori |
| `/status/` | Status setiap nomor bot, diperbarui tiap 60 detik |

Ada juga halaman 404, OG image per halaman, `sitemap.xml` dan `robots.txt`.

## Stack

Next.js 16 (App Router, `output: 'export'`), React 19, TypeScript, Tailwind CSS 4, Lenis (smooth scroll), Vitest + Testing Library.

## Menjalankan

Butuh Node.js 22.

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:3000
```

Tanpa `NEXT_PUBLIC_API_URL`, mode dev dan build staging (`NEXT_PUBLIC_SITE_ENV` selain `production`) memakai data contoh dari `src/mocks/`. Build production tidak pernah memakai mock; tanpa API, section yang butuh data menampilkan state error.

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server development |
| `npm run build` | Ambil snapshot command dari API (kalau ada), lalu build ke `out/` |
| `npm run lint` | ESLint |
| `npm run typecheck` | Cek tipe TypeScript |
| `npm test` | Vitest |

Untuk melihat hasil build: `npx serve out`.

## Environment

| Variable | Keterangan |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL publik situs, dipakai untuk canonical, OG dan sitemap |
| `NEXT_PUBLIC_API_URL` | URL API backend SuikaBot. Kosong berarti tanpa data live |
| `NEXT_PUBLIC_SITE_ENV` | `production` atau `preview`. Selain `production`, situs memakai `noindex` dan analytics mati |
| `NEXT_PUBLIC_CF_BEACON_TOKEN` | Token Cloudflare Web Analytics. Kosongkan kalau Web Analytics di-enable dari project Pages |
| `NEXT_PUBLIC_CLARITY_ID` | Project ID Microsoft Clarity |
| `SITE_DATA_URL` | URL Web App Apps Script. Kosong berarti testimoni dan traktir memakai snapshot yang di-commit, atau data contoh di dev/staging |

Endpoint API yang dipakai: `/web/suika-bot-list`, `/total-identities/wa`, `/web/commands`. API harus mengizinkan CORS dari domain situs.

## Struktur

```
src/app/          halaman, layout, OG image, sitemap, robots, font
src/components/   komponen per area (hero, home, commands, status, layout, cta, ui)
src/lib/          config, klien API, helper
src/mocks/        data contoh untuk mode dev
src/data/         snapshot command dan snapshot data situs (testimoni, traktir) yang di-commit
apps-script/      Apps Script untuk spreadsheet: menu, tombol Publikasikan, Web App
tests/            tes Vitest, struktur mengikuti src/
scripts/          fetch-commands.ts dan fetch-site-data.ts (prebuild), subset-fonts.py
docs/             PRD, spec, rencana dan laporan delivery
```

## Deploy

GitHub Actions men-deploy ke satu project Cloudflare Pages (`suikabot-landingpage`):

| Pemicu | Workflow | Hasil |
|---|---|---|
| PR ke `dev` atau `main` | `pr-check.yml` | Lint, typecheck, test, build |
| Push ke `dev` | `deploy-preview.yml` | Staging di `dev.suikabot-landingpage-staging.pages.dev` |
| Push ke `main` | `deploy-prod.yml` | Production di `bot.suikastd.dev`, plus tag versi dan GitHub Release |
| Tombol Publikasikan di spreadsheet, atau Run workflow manual | `publish-data.yml` | Build ulang dan deploy production tanpa tag versi dan tanpa release |

Isi di GitHub → Settings → Environments:

- **`staging`**: variable `PREVIEW_SITE_URL`, `SITE_DATA_URL`; secret `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_PROJECT_NAME`
- **`production`**: variable `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, `SITE_DATA_URL`, `NEXT_PUBLIC_CLARITY_ID` (opsional); secret yang sama

`NEXT_PUBLIC_SITE_ENV` diisi otomatis oleh workflow, jangan diset di GitHub.

## Catatan

- **Font**: Geist dipangkas ke huruf Latin dan ketebalan 400 sampai 700 (`src/app/fonts/`). Jalankan `python scripts/subset-fonts.py` (butuh `pip install fonttools brotli`) setelah upgrade paket `geist`.
- **Snapshot data situs**: `src/data/site-data.snapshot.json` ditimpa saat build kalau `SITE_DATA_URL` diisi. Jangan commit hasilnya.
- **OG image** dibuat saat build dari `src/lib/og.tsx`, memakai PNG di `src/assets/og/`.
- **Copy** berbahasa Indonesia. Gerakan menghormati `prefers-reduced-motion`, dan animasi yang berjalan lebih dari 5 detik punya tombol jeda.
- **Commit** memakai format `type(scope): pesan`, misalnya `feat(hero): ...` atau `fix(app): ...`.
