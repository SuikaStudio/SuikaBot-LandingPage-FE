# Website Publik SuikaBot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ganti aplikasi Vite lama dengan website publik SuikaBot berbasis Next.js (static export): beranda, `/commands`, `/status`, dan 404, dengan CTA yang membuka chat WhatsApp ke nomor bot yang aktif.

**Architecture:** Next.js App Router dengan `output: 'export'`, di-deploy sebagai file statis ke Cloudflare Pages. Daftar command dibaca dari snapshot JSON yang di-commit (diperbarui oleh script prebuild bila API tersedia) dan dirender saat build. Data yang cepat berubah (nomor bot, statistik, testimoni, Traktir) diambil di browser lewat satu lapisan `lib/api` dengan state loading/empty/error.

**Tech Stack:** Next.js (stabil terbaru), React, TypeScript, Tailwind CSS v4 (`@tailwindcss/postcss`), paket `geist`, Vitest + Testing Library + jsdom, `tsx` untuk script, Cloudflare Pages via `wrangler-action`, Node 22.

**Spec:** [docs/superpowers/specs/2026-12-11-suikabot-website-publik-design.md](../specs/2026-12-11-suikabot-website-publik-design.md). Baca bersama plan ini; nomor bagian (6.x) merujuk ke spec.

## Global Constraints

- Bahasa UI: Indonesia. `<html lang="id">`. Nama produk selalu **SuikaBot** (satu kata), studio selalu **Suika Studio**.
- Tidak boleh ada karakter em dash di teks UI, komentar, atau copy. Pakai koma, titik, titik dua, atau tanda kurung.
- Tidak boleh ada angka, testimoni, nama, command, atau fitur karangan di production. Data kosong atau gagal ditampilkan sebagai state, bukan diisi contoh.
- Setiap komponen yang menampilkan data punya state loading, empty, dan error.
- Kontras teks minimal WCAG AA (4,5:1, teks besar 3:1). Tap target minimal 44 px. Tanpa scroll horizontal di lebar 360 px.
- Semua kontrol bisa dipakai dengan keyboard, fokus terlihat (tidak ada `outline: none` tanpa pengganti), dialog tertutup dengan Escape, `cursor: pointer` di kontrol aktif.
- Semua gerak berhenti dengan `prefers-reduced-motion: reduce`. Gerak lebih dari 5 detik punya tombol jeda.
- Token warna (spec 6.2): `surface #fdfbf4`, `surface-2 #f4f0d7`, `line #eae8dc`, `text #1b240f`, `muted #5c6150`, `lime #a7c957`, `green #6a994e` (bukan untuk teks), `green-text #3f5d2e`, `red #f25e5e`, `salmon #f4978e`, `yellow #f2c94c`.
- Font: Geist Sans (isi 400, judul 500) dan Geist Mono (label, command, angka teknis), di-host sendiri lewat `next/font` dari paket `geist`.
- Env: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_ENV` (`production` | `preview`), `NEXT_PUBLIC_CF_BEACON_TOKEN`, `NEXT_PUBLIC_CLARITY_ID`.
- Link tetap: Channel `https://www.whatsapp.com/channel/0029VaNiu6g3bbV7077Sb429`, GitHub `https://github.com/SuikaBot`, Suika Studio `https://suikastd.dev`, Privacy `https://www.suikastd.dev/privacy-policy#suika-bot`, ToS `https://www.suikastd.dev/terms-of-service#suika-bot` (dari pemilik), keduanya dalam satu modul konstanta `src/lib/links.ts`.
- Logo asli dari pemilik ada di `assets-source/brand/` (WebP, kanvas berisi banyak ruang kosong): `suikabot-horizontal.webp` (lockup horizontal, dipakai di navbar dan footer), `suikabot-vertical.webp` (lockup vertikal), `suikabot-logogram.webp` (maskot saja: favicon, avatar chat), `suikabot-logogram-alt.webp` (varian maskot). Jangan diubah warna, bentuk, atau proporsinya; hanya dipotong ruang kosongnya. Wordmark berwarna biru dan bayangan abu adalah bagian logo, bukan token UI. Teks alt: "SuikaBot".
- Navbar hanya berisi halaman yang ada: Commands, Status, tombol Chat SuikaBot. Tidak ada link ke `/brand` atau `/sb`.
- Jangan commit file rahasia (`.env`). Pesan commit diakhiri baris `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **`bot_id` bukan nomor bersih** (misalnya berisi `@s.whatsapp.net`, spasi, atau `+`): link `wa.me` harus tetap berisi digit saja, dan nomor yang disamarkan tetap 5 digit awal + bintang + 3 digit akhir. Diuji di Task 2 (`toWaNumber`, `maskPhone`).
2. **API membalas 200 dengan bentuk tak terduga** (`suikaBotList` hilang, `detail` kosong, `data` null): halaman tidak crash, section masuk state error. Diuji di Task 3 (`parseBots`, `parseIdentities`).
3. **Pengguna mengklik CTA sebelum data nomor dimuat, atau API sangat lambat:** tombol menunggu maksimal 3 detik lalu membuka WhatsApp atau dialog, tidak macet dan tidak membuka dua tab. Diuji di Task 5 (`ChatCta`).
4. **Query string `/commands` berisi kategori atau nilai yang tidak ada** (`?kategori=xyz&tempat=abc`): diabaikan dengan aman, daftar lengkap tampil. Diuji di Task 8 (`readFilters`).
5. **Snapshot hasil API tidak valid atau kosong saat prebuild:** snapshot yang di-commit tidak tertimpa, build tetap lanjut. Diuji di Task 4 (`resolveSnapshot`).

---

## File Structure

```
next.config.ts                 static export, images unoptimized, trailingSlash
postcss.config.mjs             @tailwindcss/postcss
vitest.config.ts               jsdom, alias @ -> src
eslint.config.mjs              eslint-config-next (flat)
scripts/fetch-commands.ts      prebuild: perbarui snapshot command bila API tersedia
src/
  app/
    layout.tsx                 html lang=id, font, Navbar, Footer, Analytics
    globals.css                Tailwind + @theme token + base (cursor, focus, reduced motion)
    page.tsx                   beranda
    commands/page.tsx          /commands (server) + CommandsExplorer (client)
    status/page.tsx            /status
    not-found.tsx              404
    opengraph-image.tsx, commands/opengraph-image.tsx, status/opengraph-image.tsx
    sitemap.ts, robots.ts
  components/
    layout/Navbar.tsx, layout/Footer.tsx
    cta/ChatCta.tsx, cta/NoBotDialog.tsx, cta/OpenChatButton.tsx
    hero/Hero.tsx, hero/AnimatedBackground.tsx, hero/ChatSimulation.tsx, hero/chatScript.ts
    home/Stats.tsx, home/FeaturedCommands.tsx, home/Testimonials.tsx, home/TraktirLeaderboard.tsx, home/BotSummary.tsx, home/Faq.tsx, home/faq-data.ts
    commands/CommandsExplorer.tsx, commands/CommandCard.tsx
    status/StatusBoard.tsx
    ui/Reveal.tsx, ui/SectionState.tsx
    analytics/Analytics.tsx
  lib/
    config.ts                  baca env
    api/http.ts                fetchJson dengan timeout
    api/types.ts               tipe kontrak (spec 6.10)
    api/parse.ts               parser defensif
    api/client.ts              getBots, getIdentities, getTestimonials, getTraktir, getCommands
    hooks/useRemote.ts         state loading/success/empty/error
    bots.ts                    pickOnlineBot, toWaNumber, maskPhone, waLink, botState
    format.ts                  formatRupiah, formatNumber
    commands.ts                searchCommands, readFilters, writeFilters, featuredCommands
    track.ts                   track(event, attrs)
  data/commands.snapshot.json  snapshot command asli (di-commit)
  mocks/*.json                 fixture development saja
tests/ ...                     cermin struktur src (lihat tiap task)
```

---

### Task 1: Ganti Vite dengan kerangka Next.js

**Files:**
- Delete: `src/` (seluruh isi lama), `index.html`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `.eslintrc.cjs`, `public/vite.svg`
- Keep: `public/favicon.svg`, `public/suika-icon.svg`
- Modify: `package.json`, `.gitignore` (hapus baris `package-lock.json` hanya bila pemilik setuju; bila belum ada jawaban, biarkan dan catat di laporan), `.env.example`
- Create: `next.config.ts`, `postcss.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `eslint.config.mjs`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (sementara: satu `h1` "SuikaBot"), `tests/setup.ts`, `tests/smoke.test.ts`

**Interfaces:**
- Produces: alias impor `@/` = `src/`; kelas Tailwind dari token (`bg-surface`, `text-text`, `text-muted`, `bg-lime`, `text-green-text`, dst.); variabel font `--font-geist-sans`, `--font-geist-mono`; skrip npm `dev`, `build`, `prebuild`, `lint`, `typecheck`, `test`.

- [ ] **Step 1: Hapus file aplikasi lama** (daftar di atas) dengan `git rm -r`.
- [ ] **Step 2: Ganti `package.json`**: `name` `suikabot-web`, hapus semua dependency lama, pasang `next react react-dom geist` dan dev `typescript @types/react @types/react-dom @types/node tailwindcss @tailwindcss/postcss vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom eslint eslint-config-next tsx`. Skrip: `"dev": "next dev"`, `"prebuild": "tsx scripts/fetch-commands.ts"` (dibuat di Task 4; sampai saat itu skrip berisi `echo skip`), `"build": "next build"`, `"lint": "eslint ."`, `"typecheck": "tsc --noEmit"`, `"test": "vitest run"`.
- [ ] **Step 3: `next.config.ts`**: `output: 'export'`, `images: { unoptimized: true }`, `trailingSlash: true`.
- [ ] **Step 4: `globals.css`**: `@import "tailwindcss";`, blok `@theme` berisi semua token warna Global Constraints sebagai `--color-*` dan `--font-sans: var(--font-geist-sans)`, `--font-mono: var(--font-geist-mono)`. Lapisan base: `a[href],button,summary,label[for],[role=button]{cursor:pointer}`, `:disabled{cursor:not-allowed}`, `:focus-visible{outline:2px solid #3f5d2e;outline-offset:2px}`, `body` warna `surface`/`text`, dan `@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}`.
- [ ] **Step 5: `layout.tsx`**: `<html lang="id">` dengan kelas `GeistSans.variable GeistMono.variable`, `metadata.title.template` `"%s | SuikaBot"`, default `"SuikaBot: Bot WhatsApp by Suika Studio"`, `metadataBase` dari `NEXT_PUBLIC_SITE_URL`.
- [ ] **Step 6: Vitest**: `vitest.config.ts` (environment `jsdom`, `setupFiles: ['tests/setup.ts']`, alias `@`), `tests/setup.ts` impor `@testing-library/jest-dom/vitest`. Tes asap `tests/smoke.test.ts`: `expect(1 + 1).toBe(2)`.
- [ ] **Step 7: `.env.example`**: lima variabel Global Constraints, dengan `NEXT_PUBLIC_SITE_URL=https://bot.suikastd.dev` dan `NEXT_PUBLIC_SITE_ENV=production`.
- [ ] **Step 7b: Aset logo**: dengan script sekali pakai di luar repo (misalnya `npx --yes sharp-cli` atau Node + `sharp` di folder scratch), potong ruang kosong (`trim`) dari keempat file `assets-source/brand/*.webp` lalu simpan ke `public/brand/` dengan nama sama, plus versi PNG untuk `suikabot-horizontal` dan `suikabot-logogram` (dipakai OG image, karena `next/og` tidak membaca WebP). Buat `src/app/icon.png` (512×512) dan `src/app/apple-icon.png` (180×180) dari logogram dengan latar transparan; hapus `public/favicon.svg` dan `public/suika-icon.svg` lama. Catat lebar dan tinggi hasil potongan di `src/lib/brand.ts` (`export const logo = { horizontal: { src, width, height }, logogram: {...}, vertical: {...} }`) agar setiap `<img>` punya `width`/`height`.
- [ ] **Step 8: Verifikasi**: `npm install && npm run typecheck && npm run lint && npm test && npm run build`. Expected: semua sukses, folder `out/` berisi `index.html` dan `404.html`.
- [ ] **Step 9: Commit**: `chore: replace Vite app with Next.js static export scaffold`.

---

### Task 2: Utilitas murni nomor bot dan format

**Files:**
- Create: `src/lib/bots.ts`, `src/lib/format.ts`
- Test: `tests/lib/bots.test.ts`, `tests/lib/format.test.ts`

**Interfaces:**
- Consumes: tipe `Bot` dari Task 3. Agar task ini mandiri, definisikan dulu `src/lib/api/types.ts` dengan `export type Bot = { name: string; status: boolean; reason: string | null; bot_id: string; created_at: string; version?: string }` (Task 3 melengkapi file ini).
- Produces:
  - `pickOnlineBot(list: Bot[], active: Bot | null): Bot | null`
  - `toWaNumber(botId: string): string` (digit saja)
  - `maskPhone(botId: string): string`
  - `waLink(botId: string, text?: string): string`
  - `type BotState = 'online' | 'offline' | 'banned' | 'backup'`, `botState(bot: Bot): BotState`
  - `formatRupiah(n: number): string`, `formatNumber(n: number): string`

- [ ] **Step 1: Tulis tes yang gagal** di `tests/lib/bots.test.ts`:
  - `pickOnlineBot` memilih `active` bila `active.status === true`.
  - Bila `active` offline atau `null`, memilih bot online pertama dengan `created_at` paling lama yang `reason`-nya tidak mengandung `"Banned"`.
  - Mengembalikan `null` bila semua offline atau banned.
  - `toWaNumber('628123456789@s.whatsapp.net') === '628123456789'`, `toWaNumber('+62 812-3456-789') === '628123456789'`.
  - `maskPhone('628123456789') === '62812****789'`; input kurang dari 8 digit dikembalikan apa adanya.
  - `waLink('628123456789', '.menu') === 'https://wa.me/628123456789?text=.menu'`; tanpa teks tidak ada `?text=`; teks `.feedback ` di-encode (`%20`).
  - `botState`: `status true` dan reason tanpa kata kunci menjadi `online`; reason mengandung `Banned` menjadi `banned` (walau status true); mengandung `Backup` menjadi `backup`; sisanya `offline`.
  - `tests/lib/format.test.ts`: `formatRupiah(150000) === 'Rp150.000'`, `formatNumber(12345) === '12.345'`.
- [ ] **Step 2: Jalankan** `npx vitest run tests/lib`. Expected: FAIL (modul tidak ada).
- [ ] **Step 3: Implementasi** di `src/lib/bots.ts` dan `src/lib/format.ts`. Format angka memakai `Intl.NumberFormat('id-ID')`; `formatRupiah` menghapus spasi setelah `Rp` agar konsisten.
- [ ] **Step 4: Jalankan** `npx vitest run tests/lib`. Expected: PASS.
- [ ] **Step 5: Commit**: `feat: add bot selection, WhatsApp link and number formatting helpers`.

---

### Task 3: Lapisan API (tipe, parser defensif, client, hook)

**Files:**
- Modify: `src/lib/api/types.ts`
- Create: `src/lib/config.ts`, `src/lib/api/http.ts`, `src/lib/api/parse.ts`, `src/lib/api/client.ts`, `src/lib/hooks/useRemote.ts`, `src/mocks/bots.json`, `src/mocks/identities.json`, `src/mocks/testimonials.json`, `src/mocks/traktir.json`
- Test: `tests/lib/api/parse.test.ts`, `tests/lib/api/client.test.ts`, `tests/lib/hooks/useRemote.test.tsx`

**Interfaces:**
- Consumes: `Bot` (Task 2).
- Produces:
  - Tipe: `BotList = { list: Bot[]; active: Bot | null; version: string | null }`, `Identities = { total: number; personal: number; group: number }`, `Testimonial = { id: string; name: string; label: string | null; message: string; created_at: string }`, `TraktirEntry = { rank: number; name: string; total_amount: number; count: number }`, `Traktir = { updated_at: string | null; items: TraktirEntry[] }`, `CommandOption = { flag: string; description: string | null }`, `CommandMode = { title: string; usage: string; how: string }`, `Command = { name: string; aliases: string[]; category: string; title: string | null; description: string | null; modes: CommandMode[]; options: CommandOption[]; examples: string[]; limits: string[]; platforms: string[]; scope: ('private' | 'group')[]; is_new: boolean; is_featured: boolean }`, `CommandCategory = { id: string; name: string; description: string | null }`, `CommandsData = { updated_at: string | null; categories: CommandCategory[]; commands: Command[] }`.
  - `config = { siteUrl, apiUrl: string | null, siteEnv: 'production' | 'preview', cfBeacon: string | null, clarityId: string | null, isDev: boolean }`.
  - `fetchJson<T>(url: string, opts?: { timeoutMs?: number }): Promise<T>` (default 8000 ms, melempar `ApiError` dengan `kind: 'timeout' | 'http' | 'network' | 'not_found'`).
  - Parser yang melempar `ApiError('shape')` bila bentuk salah: `parseBots(json): BotList`, `parseIdentities(json): Identities`, `parseTestimonials(json): Testimonial[]`, `parseTraktir(json): Traktir`, `parseCommands(json): CommandsData`.
  - Client: `getBots(): Promise<BotList>`, `getIdentities(): Promise<Identities>`, `getTestimonials(): Promise<Testimonial[]>`, `getTraktir(limit = 10): Promise<Traktir>`, `getCommands(): Promise<CommandsData>`.
  - `useRemote<T>(load: () => Promise<T>, opts?: { isEmpty?: (d: T) => boolean; refreshMs?: number }): { state: 'loading' | 'success' | 'empty' | 'error'; data: T | null; reload: () => void; loadedAt: Date | null }`.

- [ ] **Step 1: Tulis tes parser yang gagal**:
  - `parseBots` membaca `data.suikaBotList` dan `data.suikaActive` (spec 6.10). `active` dicocokkan ke item daftar lewat `bot_id` bila `suikaActive.bot_id` ada; bila tidak ada, `active` = `null` dan `version` tetap dari `suikaActive.version`.
  - `parseBots({ data: {} })` melempar error `kind: 'shape'`; `parseBots({ data: { suikaBotList: [] } })` mengembalikan `list: []`.
  - `parseIdentities({ total: 10, detail: [{ total: 7 }, { total: 3 }] })` menjadi `{ total: 10, personal: 7, group: 3 }`; `detail` kosong melempar `shape`.
  - `parseCommands` mengisi default untuk field opsional yang hilang (`aliases: []`, `modes: []`, `options: []`, `examples: []`, `limits: []`, `platforms: []`, `scope: ['private','group']`, `is_new: false`, `is_featured: false`, `title/description: null`) dan membuang command tanpa `name` atau `category`.
  - `parseTraktir` mengurutkan `items` berdasarkan `rank`.
- [ ] **Step 2: Tulis tes client yang gagal** (mock `fetch` global):
  - `getTestimonials` dengan respons 404 di mode production mengembalikan `[]` (endpoint belum ada dianggap kosong); di mode dev (`config.isDev`) mengembalikan isi `src/mocks/testimonials.json`.
  - `getBots` dengan `apiUrl` null di production melempar `ApiError` (tidak pernah memakai mock).
  - `fetchJson` dengan respons yang tidak pernah selesai melempar `kind: 'timeout'` setelah `timeoutMs`.
- [ ] **Step 3: Tulis tes hook yang gagal** (`renderHook`): `loading` lalu `success`; loader yang melempar menjadi `error`; `isEmpty` true menjadi `empty`; `reload()` memuat ulang; dengan `refreshMs`, memuat ulang hanya saat `document.visibilityState === 'visible'`.
- [ ] **Step 4: Jalankan** `npx vitest run tests/lib/api tests/lib/hooks`. Expected: FAIL.
- [ ] **Step 5: Implementasi** file-file di atas. Endpoint: `${apiUrl}/web/suika-bot-list`, `${apiUrl}/total-identities/wa`, `${apiUrl}/web/testimonials`, `${apiUrl}/web/traktir-leaderboard?limit=${limit}`, `${apiUrl}/web/commands`. Mock hanya diimpor lewat cabang `config.isDev` (`process.env.NODE_ENV === 'development'`). Fixture mock memakai nama yang jelas fiktif (misalnya "Contoh Pengguna") karena tidak pernah tampil di production.
- [ ] **Step 6: Jalankan** `npx vitest run`. Expected: PASS.
- [ ] **Step 7: Commit**: `feat: add typed API client with defensive parsing and useRemote hook`.

---

### Task 4: Snapshot command asli dan script prebuild

**Files:**
- Create: `src/data/commands.snapshot.json`, `scripts/fetch-commands.ts`, `src/lib/commands-snapshot.ts`
- Modify: `package.json` (`prebuild` menjadi `tsx scripts/fetch-commands.ts`)
- Test: `tests/scripts/fetch-commands.test.ts`, `tests/data/snapshot.test.ts`

**Interfaces:**
- Consumes: `parseCommands`, `CommandsData` (Task 3).
- Produces: `resolveSnapshot(fetched: unknown | null, current: CommandsData): { data: CommandsData; source: 'api' | 'committed'; warning: string | null }`; `getSnapshot(): CommandsData` di `src/lib/commands-snapshot.ts` (impor JSON lalu `parseCommands`).

- [ ] **Step 1: Tulis snapshot** dari spec 6.11. Kategori: `bot` "Bot Commands" 🍉, `sticker` "Sticker" ✏️, `tools` "Tools" 🧰 (emoji disimpan di field `name` sesuai menu asli: `"Bot Commands 🍉"`, dst.). Command:
  - `p` dan `hi` (`bot`): `description` "Menyapa SuikaBot".
  - `.menu` (`bot`): `description` "Melihat daftar perintah SuikaBot".
  - `.sticker` (`sticker`, alias `.s`, `title` "Buat & Convert Stiker", `is_featured: true`): tiga `modes` dari spec, `options` `--nowm --pack --author --quote --brat --bratnim` dengan `description: null`, `examples` `[".s --brat --pack SuikaSticker --author SuikaDev"]`, `limits` `["Maksimal ukuran file 5 MB", "Maksimal durasi video/GIF 7 detik", "Maksimal panjang teks 12 sampai 18 kata"]`.
  - `.download` (`tools`, alias `.dl`, `title` "Downloader", `is_featured: true`): `description` "Unduh video, audio, atau foto dari media sosial", dua `modes` (kirim link: `.dl <link>`; reply link: `.dl`), `options` `--audio --mute --doc --quality <resolusi> --bitrate <kbps>` dengan `description: null`, `examples` `[".dl https://youtu.be/... --quality 720 --doc"]`, `limits` `["Maksimal ukuran file 20 MB"]`, `platforms` 22 nama persis dari spec 6.11.
  - `updated_at` `"2026-12-11T00:00:00Z"`.
- [ ] **Step 2: Tulis tes yang gagal**:
  - `tests/data/snapshot.test.ts`: `getSnapshot()` lolos `parseCommands`, berisi tepat 5 command dan 3 kategori, `.download` punya 22 platform, tidak ada string yang mengandung karakter em dash.
  - `tests/scripts/fetch-commands.test.ts`: `resolveSnapshot(null, current)` mengembalikan `source: 'committed'` dengan warning; `resolveSnapshot({ data: { commands: [] , categories: [] } }, current)` mengembalikan `committed` (hasil kosong tidak menimpa); bentuk invalid mengembalikan `committed`; hasil valid tidak kosong mengembalikan `source: 'api'`.
- [ ] **Step 3: Jalankan** `npx vitest run tests/data tests/scripts`. Expected: FAIL.
- [ ] **Step 4: Implementasi** `resolveSnapshot` (diekspor dari `scripts/fetch-commands.ts`, dengan `main()` yang hanya berjalan bila file dijalankan langsung). `main()`: bila `NEXT_PUBLIC_API_URL` ada, `fetch` `/web/commands` dengan timeout 10 detik; tulis file snapshot hanya bila `source === 'api'`; selalu `exit 0`; cetak `warning` ke `console.warn`.
- [ ] **Step 5: Jalankan** `npx vitest run` lalu `npm run build` tanpa `NEXT_PUBLIC_API_URL`. Expected: tes PASS, build sukses dengan peringatan "memakai snapshot yang di-commit", file snapshot tidak berubah (`git diff --exit-code src/data`).
- [ ] **Step 6: Commit**: `feat: add committed command snapshot and resilient prebuild refresh`.

---

### Task 5: Kerangka situs, CTA chat, dan analytics

**Files:**
- Create: `src/lib/track.ts`, `src/components/cta/ChatCta.tsx`, `src/components/cta/NoBotDialog.tsx`, `src/components/cta/OpenChatButton.tsx`, `src/components/layout/Navbar.tsx`, `src/components/layout/Footer.tsx`, `src/components/analytics/Analytics.tsx`, `src/components/ui/SectionState.tsx`, `src/components/ui/Reveal.tsx`
- Modify: `src/app/layout.tsx`
- Test: `tests/components/ChatCta.test.tsx`, `tests/components/Navbar.test.tsx`, `tests/lib/track.test.ts`

**Interfaces:**
- Consumes: `getBots`, `BotList` (Task 3), `pickOnlineBot`, `waLink` (Task 2), `config` (Task 3).
- Produces:
  - `track(event: 'chat_cta_click' | 'status_chat_click' | 'command_try_click', attrs: Record<string, string>): void` (memanggil `window.clarity('event', event)` dan `window.clarity('set', key, value)` bila ada; tidak melempar bila Clarity tidak termuat).
  - `<ChatCta location="hero" | "navbar" | "status" | "404" variant="primary" | "pill" />` (label "Chat SuikaBot").
  - `<OpenChatButton text: string; label: string; location: string />` (dipakai untuk `.feedback ` dan Traktir; memakai logika nomor yang sama).
  - `<SectionState state="loading" | "empty" | "error" emptyText?: string errorText?: string onRetry?: () => void />`.
  - `<Reveal>` (fade + geser 12 px sekali saat masuk viewport, lewat `IntersectionObserver`; tanpa gerak saat reduced motion).

- [ ] **Step 1: Tulis tes yang gagal** `tests/components/ChatCta.test.tsx` (mock `getBots`, `window.open`, `track`):
  - Data siap dan ada nomor online: klik memanggil `window.open('https://wa.me/<digit>?text=.menu', '_blank', 'noopener')` sekali dan `track('chat_cta_click', { location: 'hero', result: 'opened' })`.
  - Semua offline: klik membuka dialog berjudul "Semua nomor SuikaBot sedang tidak aktif" dengan link ke `/status/` dan Channel; Escape menutup dialog dan fokus kembali ke tombol; `result: 'no_bot'`.
  - Data belum datang: klik menunggu; bila data datang dalam 3 detik, membuka WhatsApp; bila lewat 3 detik (fake timers), membuka dialog dengan `result: 'error'`. Klik ganda selama menunggu hanya membuka satu tab.
  - API gagal: dialog muncul, `result: 'error'`.
- [ ] **Step 2: Tulis tes yang gagal** `tests/components/Navbar.test.tsx`: link "Commands" ke `/commands/`, "Status" ke `/status/`, ada tombol "Chat SuikaBot"; di viewport mobile tombol menu punya `aria-expanded` yang berubah saat diklik dan Escape menutup menu; tidak ada link ke `/brand` atau `/sb`.
- [ ] **Step 3: Tulis tes yang gagal** `tests/lib/track.test.ts`: tanpa `window.clarity` tidak melempar; dengan stub, memanggil `event` dan `set` per atribut.
- [ ] **Step 4: Jalankan** `npx vitest run tests/components tests/lib/track.test.ts`. Expected: FAIL.
- [ ] **Step 5: Implementasi.** Data nomor dimuat sekali per halaman (modul cache sederhana di `ChatCta`, dibagi oleh semua instance). Dialog memakai `<dialog>` native dengan `showModal()`. Footer sesuai spec 6.1 dengan tahun dari `new Date().getFullYear()`. `Analytics.tsx`: beacon Cloudflare (`<Script strategy="afterInteractive" defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token })}/>`) dan Clarity (`strategy="lazyOnload"`), masing-masing hanya bila token/ID ada dan `siteEnv === 'production'`. `layout.tsx` memasang Navbar, `<main>`, Footer, Analytics.
- [ ] **Step 6: Jalankan** `npx vitest run` dan `npm run build`. Expected: PASS dan sukses.
- [ ] **Step 7: Commit**: `feat: add site shell with active-number chat CTA and analytics`.

---

### Task 6: Hero dengan latar beranimasi dan simulasi chat

**Files:**
- Create: `src/components/hero/Hero.tsx`, `src/components/hero/AnimatedBackground.tsx`, `src/components/hero/ChatSimulation.tsx`, `src/components/hero/chatScript.ts`
- Modify: `src/app/page.tsx`
- Test: `tests/components/ChatSimulation.test.tsx`, `tests/components/Hero.test.tsx`

**Interfaces:**
- Consumes: `ChatCta` (Task 5), `useRemote`, `getBots`, `getIdentities` (Task 3), `formatNumber` (Task 2).
- Produces:
  - `type ChatStep = { from: 'user' | 'bot'; kind: 'text' | 'mono' | 'media'; content: string; mediaLabel?: string; time: string }`, `chatScript: ChatStep[]`.
  - `<ChatSimulation script={chatScript} paused: boolean />`, `<AnimatedBackground paused: boolean />`, `<Hero />` (memegang state `paused`).

- [ ] **Step 1: Tulis `chatScript`** dengan teks asli dari spec 6.5: (1) user `p`; (2) bot "Kamu nyari aku 😨 Kalo mau buat stiker cek perintahnya di .menu ya 😁"; (3) user `.menu`; (4) bot (mono) ringkasan menu: `🔰 SuikaBot 🔰`, blok `╭┈─「 BOT COMMANDS 🍉 」` `│ • p` `│ • hi` `│ • .menu` `╰┈──`, blok STICKER ✏️ `.sticker`, blok TOOLS 🧰 `.download`; (5) user media + `.s` dengan `mediaLabel` "[gambar dari pemilik]"; (6) bot media `mediaLabel` "[stiker dari pemilik]". Placeholder media tampil sebagai kotak bergaris dengan label itu sampai aset diberikan.
- [ ] **Step 2: Tulis tes yang gagal** `tests/components/ChatSimulation.test.tsx` (fake timers):
  - Awalnya hanya pesan pertama; indikator mengetik muncul sebelum setiap pesan bot (jeda 1000 sampai 1500 ms); setelah skrip selesai dan jeda 4 detik, mulai ulang.
  - `paused` true menghentikan kemajuan.
  - Dengan `matchMedia('(prefers-reduced-motion: reduce)')` true, semua 6 pesan tampil sekaligus tanpa indikator mengetik.
  - Kontainer animasi `aria-hidden="true"` dan ada teks khusus pembaca layar "Contoh percakapan: kirim p atau .menu ke SuikaBot untuk melihat daftar perintah."
- [ ] **Step 3: Tulis tes yang gagal** `tests/components/Hero.test.tsx`: ada satu `h1` berisi "Ketik perintah, SuikaBot langsung membalas."; label "Bot WhatsApp · by Suika Studio"; tombol "Chat SuikaBot" dan link "Lihat commands" ke `/commands/`; tombol "Jeda animasi" mengubah label jadi "Lanjutkan animasi" dan meneruskan `paused` ke latar dan chat; baris info menampilkan total pengguna, versi, dan jumlah nomor online saat data ada, dan tidak dirender sama sekali saat salah satu request gagal (tidak menampilkan 0).
- [ ] **Step 4: Jalankan** `npx vitest run tests/components`. Expected: FAIL.
- [ ] **Step 5: Implementasi** sesuai spec 6.5 dan 6.6 dan mockup hero A v3: gelembung keluar `#d9fdd3` dengan jam dan centang biru, gelembung masuk putih, header dengan avatar logogram (`logo.logogram`) + "online", HP berbingkai `#1b240f`. Latar: tiga gumpalan `radial-gradient` lime/green/salmon di-blur, `@keyframes` hanya `transform`, siklus 18 s, 22 s, 26 s, plus lapisan grain SVG `feTurbulence` (data URI) dengan opacity 0.22; `animation-play-state: paused` saat `paused`. Lead: "Simpan nomornya, ketik perintah, bot langsung membalas. Bisa di chat pribadi maupun grup." Layout dua kolom di `md` ke atas, satu kolom di mobile (chat di bawah teks).
- [ ] **Step 6: Jalankan** `npx vitest run` dan `npm run build`. Expected: PASS dan sukses.
- [ ] **Step 7: Commit**: `feat: add hero with animated background and WhatsApp chat simulation`.

---

### Task 7: Section beranda (statistik, fitur, testimoni, Traktir, nomor, FAQ)

**Files:**
- Create: `src/components/home/Stats.tsx`, `FeaturedCommands.tsx`, `Testimonials.tsx`, `TraktirLeaderboard.tsx`, `BotSummary.tsx`, `Faq.tsx`, `faq-data.ts`
- Modify: `src/app/page.tsx`
- Test: `tests/components/home/*.test.tsx`

**Interfaces:**
- Consumes: `useRemote`, client API (Task 3), `getSnapshot` (Task 4), `featuredCommands` (didefinisikan di sini dan dipakai lagi di Task 8: `featuredCommands(data: CommandsData, max = 8): Command[]` di `src/lib/commands.ts`), `OpenChatButton`, `SectionState`, `Reveal` (Task 5), `formatRupiah`, `formatNumber`, `botState` (Task 2).
- Produces: `faqItems: { q: string; a: string }[]` dan `faqJsonLd(items): object`.

- [ ] **Step 1: Tulis `faq-data.ts`** dengan 10 pertanyaan dan jawaban persis dari spec 6.7, tanpa catatan "(perlu dicek pemilik)". Untuk nomor 6 tulis: "Traktir lewat perintah traktir di SuikaBot. Nama penyumbang teratas tampil di leaderboard." Untuk nomor 9 tulis tanpa nama perintah hapus: "Kamu bisa menghapus data itu sendiri lewat SuikaBot." Kata "Privacy Policy Suika Studio" ditautkan ke URL Privacy di Global Constraints.
- [ ] **Step 2: Tulis tes yang gagal**:
  - `Stats`: loading menampilkan skeleton berlabel "Memuat statistik"; sukses menampilkan "Total pengguna", "Chat pribadi", "Grup", "Versi bot" dengan angka berformat; error menampilkan "Statistik belum bisa dimuat" dan tombol "Coba lagi" yang memanggil `reload`.
  - `featuredCommands(snapshot)`: mengembalikan `.sticker` dan `.download` (yang `is_featured`); bila tidak ada yang bertanda, satu per kategori; tidak pernah lebih dari `max`.
  - `FeaturedCommands`: menampilkan judul dan deskripsi command unggulan dan link "Lihat semua command" ke `/commands/`.
  - `Testimonials`: data kosong menampilkan "Kirim .feedback di SuikaBot, pesan terpilih bisa tampil di sini." dan tombol yang membuka chat dengan teks `.feedback `; data ada menampilkan nama, label, pesan; ada tombol jeda carousel; error menampilkan state error.
  - `TraktirLeaderboard`: 3 teratas di podium, peringkat 4 sampai 10 di daftar, nominal `Rp150.000`; kosong menampilkan ajakan dan tombol "Traktir SuikaBot"; tombol membuka chat dengan teks `.traktir` (konstanta `TRAKTIR_COMMAND` di file ini, mudah diganti).
  - `BotSummary`: menampilkan "N nomor online" dan link ke `/status/`; error menampilkan link ke `/status/` saja.
  - `Faq`: 10 item `<details>`, bisa dibuka dengan Enter pada `summary`; `faqJsonLd` menghasilkan `@type: 'FAQPage'` dengan 10 `Question`.
- [ ] **Step 3: Jalankan** `npx vitest run tests/components/home`. Expected: FAIL.
- [ ] **Step 4: Implementasi** dengan urutan beranda spec 6.3, setiap section dibungkus `Reveal`, label mono di atas setiap judul section. Statistik count-up hanya saat terlihat dan tanpa animasi saat reduced motion. JSON-LD FAQ dirender di `page.tsx` sebagai `<script type="application/ld+json">`.
- [ ] **Step 5: Jalankan** `npx vitest run` dan `npm run build`. Expected: PASS dan sukses.
- [ ] **Step 6: Commit**: `feat: add homepage sections with real-data states and FAQ`.

---

### Task 8: Halaman `/commands`

**Files:**
- Create: `src/app/commands/page.tsx`, `src/components/commands/CommandsExplorer.tsx`, `src/components/commands/CommandCard.tsx`
- Modify: `src/lib/commands.ts`
- Test: `tests/lib/commands.test.ts`, `tests/components/CommandsExplorer.test.tsx`

**Interfaces:**
- Consumes: `getSnapshot` (Task 4), `getCommands` (Task 3), `waLink`, `pickOnlineBot` via `OpenChatButton` (Task 5), `track`.
- Produces:
  - `type CommandFilters = { q: string; kategori: string | null; tempat: 'private' | 'group' | null }`
  - `readFilters(params: URLSearchParams, categories: CommandCategory[]): CommandFilters`
  - `writeFilters(f: CommandFilters): string` (query string tanpa nilai kosong)
  - `searchCommands(data: CommandsData, f: CommandFilters): Command[]`

- [ ] **Step 1: Tulis tes yang gagal** `tests/lib/commands.test.ts`:
  - `searchCommands` dengan `q: 'tiktok'` menemukan `.download` (cocok ke `platforms`); alias: `q: '.s'` menemukan `.sticker`; pencarian tidak peka huruf besar dan mengabaikan spasi di awal/akhir.
  - Filter `kategori: 'sticker'` hanya `.sticker`; `tempat: 'group'` memakai `scope`.
  - `readFilters` dengan `?kategori=xyz&tempat=abc` mengembalikan `kategori: null, tempat: null`.
  - `writeFilters({ q: 'tiktok', kategori: null, tempat: null }) === '?q=tiktok'`; semua kosong menjadi `''`.
- [ ] **Step 2: Tulis tes yang gagal** `tests/components/CommandsExplorer.test.tsx`: render awal menampilkan 5 command dari snapshot; mengetik "tiktok" menyisakan `.download` dan memperbarui URL (`history.replaceState`); hasil nol menampilkan "Command tidak ditemukan"; kartu `.download` bisa dibuka (`aria-expanded`) dan menampilkan 22 platform, opsi, batasan "Maksimal ukuran file 20 MB"; tombol "Salin" memanggil `navigator.clipboard.writeText('.download')` dan menampilkan "Tersalin"; tombol "Coba di WhatsApp" membuka chat dengan teks nama command; bila `getCommands` di browser mengembalikan data berbeda, daftar diperbarui; bila gagal, daftar snapshot tetap tampil tanpa pesan error yang mengganggu.
- [ ] **Step 3: Jalankan** `npx vitest run tests/lib/commands.test.ts tests/components/CommandsExplorer.test.tsx`. Expected: FAIL.
- [ ] **Step 4: Implementasi.** `page.tsx` adalah server component yang membaca `getSnapshot()` saat build dan merender `CommandsExplorer` (client) di dalam `<Suspense>` (wajib untuk `useSearchParams` di static export), dengan isi awal sudah lengkap di HTML. Opsi tanpa deskripsi hanya menampilkan nama flag. Metadata: title "Daftar Command", description "Semua perintah SuikaBot: stiker, downloader, dan lainnya, lengkap dengan cara pakai."
- [ ] **Step 5: Jalankan** `npx vitest run` dan `npm run build`, lalu `grep -c "tiktok" out/commands/index.html`. Expected: PASS, sukses, angka lebih dari 0 (daftar ada di HTML statis).
- [ ] **Step 6: Commit**: `feat: add searchable commands page rendered from snapshot`.

---

### Task 9: Halaman `/status`

**Files:**
- Create: `src/app/status/page.tsx`, `src/components/status/StatusBoard.tsx`
- Test: `tests/components/StatusBoard.test.tsx`

**Interfaces:**
- Consumes: `useRemote` dengan `refreshMs: 60000`, `getBots` (Task 3), `botState`, `maskPhone`, `waLink` (Task 2), `track`, `SectionState` (Task 5).

- [ ] **Step 1: Tulis tes yang gagal**: setiap bot tampil dengan nama, label status berupa teks ("Online", "Offline", "Banned", "Backup") plus ikon `aria-hidden`, alasan bila bukan `-`, versi, nomor tersamar; tombol "Chat" hanya ada untuk `online` dan memanggil `track('status_chat_click', ...)`; bot yang ditandai `active` diberi label "Nomor utama"; teks "Diperbarui pukul HH.mm" dari `loadedAt`; tombol "Muat ulang" memanggil `reload`; error menampilkan pesan, tombol "Coba lagi", dan link Channel; daftar kosong menampilkan "Belum ada nomor SuikaBot yang terdaftar."
- [ ] **Step 2: Jalankan** `npx vitest run tests/components/StatusBoard.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implementasi.** Metadata: title "Status Nomor", description "Cek nomor SuikaBot yang sedang aktif, versi bot, dan status setiap nomor."
- [ ] **Step 4: Jalankan** `npx vitest run` dan `npm run build`. Expected: PASS dan sukses.
- [ ] **Step 5: Commit**: `feat: add live bot status page`.

---

### Task 10: 404, SEO, OG image, sitemap, robots

**Files:**
- Create: `src/app/not-found.tsx`, `src/app/opengraph-image.tsx`, `src/app/commands/opengraph-image.tsx`, `src/app/status/opengraph-image.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`
- Modify: `src/app/layout.tsx` (metadata OG/Twitter, `robots` noindex saat preview)
- Test: `tests/app/seo.test.ts`

**Interfaces:**
- Consumes: `config` (Task 3), `ChatCta` (Task 5).
- Produces: `robotsFor(siteEnv): MetadataRoute.Robots`, `sitemapFor(siteUrl): MetadataRoute.Sitemap` (diekspor dari `robots.ts`/`sitemap.ts` agar bisa diuji).

- [ ] **Step 1: Tulis tes yang gagal**: `robotsFor('preview')` melarang semua (`disallow: '/'`) tanpa sitemap; `robotsFor('production')` mengizinkan semua dan menunjuk `${siteUrl}/sitemap.xml`; `sitemapFor('https://bot.suikastd.dev')` berisi tepat `/`, `/commands/`, `/status/`.
- [ ] **Step 2: Jalankan** `npx vitest run tests/app`. Expected: FAIL.
- [ ] **Step 3: Implementasi.** `sitemap.ts`, `robots.ts`, dan ketiga `opengraph-image.tsx` memakai `export const dynamic = 'force-static'`. OG image 1200×630 dengan `ImageResponse` dari `next/og`: latar `#fdfbf4`, logo horizontal PNG dari `public/brand/`, judul per halaman ("Bot WhatsApp untuk chat pribadi dan grup", "Daftar Command SuikaBot", "Status Nomor SuikaBot"), aksen lime. 404: judul "Halaman tidak ditemukan", teks "Mungkin link-nya sudah berubah. Coba mulai dari beranda.", link "Ke beranda" dan `ChatCta location="404"`.
- [ ] **Step 4: Jalankan** `npx vitest run`, `npm run build`, lalu cek `out/` berisi `404.html`, `sitemap.xml`, `robots.txt`, dan file PNG opengraph untuk tiga halaman, serta `out/index.html` berisi `og:image`. Expected: semua ada.
- [ ] **Step 5: Commit**: `feat: add 404 page, OG images, sitemap and robots`.

---

### Task 11: CI dan deploy

**Files:**
- Modify: `.github/workflows/deploy-prod.yml`, `.github/workflows/pr-check.yml`
- Create: `.github/workflows/rebuild-data.yml`, `.github/workflows/deploy-preview.yml`

- [ ] **Step 1: `pr-check.yml`**: setelah install, jalankan `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` (tanpa `continue-on-error`, hapus langkah placeholder). Build di PR memakai `NEXT_PUBLIC_SITE_URL=https://bot.suikastd.dev` dan `NEXT_PUBLIC_SITE_ENV=preview` lewat `env:`.
- [ ] **Step 2: `deploy-prod.yml`**: lint dan test sungguhan (hapus placeholder dan `continue-on-error`), tambah `typecheck`; filter secret menjadi `startswith("NEXT_PUBLIC_")`; artifact dan deploy memakai `out/` (`name: out`, `path: out/`, `pages deploy out ... --branch=main`); tambahkan `NEXT_PUBLIC_SITE_ENV=production` ke `.env`. Job versioning dan release tidak diubah.
- [ ] **Step 3: `rebuild-data.yml`**: `on: schedule: - cron: '0 20 * * *'` dan `workflow_dispatch`; checkout `main`, install, buat `.env` seperti deploy-prod, `npm run build`, deploy `out` ke `--branch=main`. Tanpa versioning dan release.
- [ ] **Step 4: `deploy-preview.yml`**: `on: push: branches: [dev]`; build dengan `NEXT_PUBLIC_SITE_ENV=preview` dan `NEXT_PUBLIC_SITE_URL` dari variabel `PREVIEW_SITE_URL`; deploy `out` dengan `--branch=dev`.
- [ ] **Step 5: Verifikasi** sintaks: `npx --yes @action-validator/cli .github/workflows/*.yml` (atau `actionlint` bila tersedia). Expected: tanpa error.
- [ ] **Step 6: Commit**: `ci: build Next.js export, add daily data rebuild and dev preview deploy`.

---

### Task 12: Verifikasi akhir (Delivery Gate antislop)

**Files:**
- Create: `docs/superpowers/reports/2026-12-11-website-publik-delivery.md`

- [ ] **Step 1:** `npm run lint && npm run typecheck && npm test && npm run build`. Expected: semua sukses.
- [ ] **Step 2:** Sajikan `out/` secara lokal (`npx serve out`) dengan `NEXT_PUBLIC_API_URL` asli bila tersedia, lalu dengan API dimatikan (URL salah). Dengan `agent-browser`, di lebar 1280 px dan 360 px, klik setiap kontrol satu per satu: navbar, menu mobile, setiap "Chat SuikaBot", dialog tidak ada nomor (buka/Escape), Lihat commands, filter dan pencarian `/commands`, buka kartu, Salin, Coba di WhatsApp, Muat ulang `/status`, accordion FAQ, Jeda animasi, tombol `.feedback` dan Traktir, link footer, halaman 404. Catat hasil per elemen dan error console.
- [ ] **Step 3:** Cek tidak ada scroll horizontal di 360 px, fokus keyboard terlihat di semua kontrol (Tab dari atas ke bawah), dan dengan emulasi `prefers-reduced-motion` semua gerak berhenti.
- [ ] **Step 4:** Cari karakter em dash di `src/`: `grep -rn "—" src` harus kosong.
- [ ] **Step 5:** Tulis laporan Delivery Gate (PASS/FAIL per blok, dengan bukti dari Step 2 sampai 4; angka Lighthouse ditulis "tidak diukur" bila tidak diukur) dan daftar hal yang masih menunggu pemilik (spec bagian 8).
- [ ] **Step 6: Commit**: `docs: add delivery gate report for public website`.
