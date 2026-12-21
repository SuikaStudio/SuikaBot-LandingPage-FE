# Data Testimoni dan Traktir dari Spreadsheet: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Testimoni dan Leaderboard Traktir diisi dari spreadsheet yang dikurasi, lewat Apps Script dengan tombol "Publikasikan", dan dirender statis saat build.

**Architecture:** Apps Script di spreadsheet menyaring tab Feedback v1, Feedback v2, dan Traktir menjadi JSON tanpa data pribadi, membekukannya di tab `_publikasi`, menyajikannya lewat Web App, lalu memicu workflow GitHub `publish-data.yml`. `prebuild` mengambil JSON itu ke `src/data/site-data.snapshot.json`. `page.tsx` membacanya saat build dan mengirimnya sebagai props ke dua komponen yang tidak lagi fetch di browser.

**Tech Stack:** Google Apps Script (V8, JavaScript biasa), Next.js 16 static export, React 19, TypeScript, Vitest (+ `node:vm` untuk mengetes logika Apps Script), GitHub Actions, Cloudflare Pages (wrangler).

**Spec:** [docs/superpowers/specs/2026-12-22-data-feedback-traktir-design.md](../specs/2026-12-22-data-feedback-traktir-design.md)

## Global Constraints

- Nomor HP, chatId, groupId, `MsgSource`, `ExtraInfo`, dan kolom `ID` Traktir tidak boleh muncul di JSON publik, HTML, atau log.
- Kolom dibaca berdasarkan teks header baris 1 (di-trim), bukan huruf kolom. Kolom yang tidak ada dianggap kosong.
- Nama tab: `Feedback v1`, `Feedback v2`, `Traktir`, `_publikasi`. Nilai kurasi: `Status` = `Tampil` (tidak peka huruf besar, di-trim). Traktir valid: `Status` = `Settlement`.
- Testimoni maksimal 30 (terbaru dulu). Traktir top 10.
- Event dispatch: `site-data-published`, repo `SuikaStudio/SuikaBot-LandingPage-FE`. Script Property token: `GITHUB_TOKEN`. Variabel build: `SITE_DATA_URL`.
- Copy untuk pengguna berbahasa Indonesia, santai tapi rapi, tanpa em dash. Nama placeholder mengandung "Contoh". Nama fallback: "Suikahabat".
- Build production tidak boleh memuat mock (`Contoh Pengguna`, `mock_1`). Pengecekan di `deploy-prod.yml` tetap berlaku.
- Baca env di kode `src/` lewat `src/lib/config.ts`. Script di `scripts/` boleh membaca `process.env` langsung, mengikuti `fetch-commands.ts`.
- Format commit `type(scope): message`, diakhiri `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Jangan push.
- Sebelum menyentuh UI atau copy (Task 3, 6), resolusikan mode antislop sesuai CLAUDE.md.
- Selesai bila `npm run lint`, `npm run typecheck`, `npm test`, dan `npm run build` lulus.

## Review Focus

1. **Pesan atau nama yang memuat nomor HP** (misalnya "chat aku 0812 3456 7890"): publikasi dibatalkan dan baris penyebabnya disebut. Diuji di Task 2 (`findPersonalData`).
2. **Kolom baru belum ditambahkan** (`NamaTampil` atau `Sembunyikan` tidak ada) atau tab hilang: tidak crash. Kolom dianggap kosong, tab hilang dianggap tanpa baris. Diuji di Task 1 dan Task 2.
3. **Nilai sel bertipe Date dari `getValues()`** (lintas realm, jadi `instanceof Date` gagal) dan string waktu tanpa zona: `created_at` tetap ISO valid. String tanpa zona dianggap WIB. Diuji di Task 1.
4. **`Amount` berupa string atau kosong** (`"5000"`, `""`, `"abc"`): angka diparse, baris yang tidak valid dilewati. Diuji di Task 2.
5. **Web App mengembalikan halaman HTML** (belum di-deploy, izin salah) atau JSON rusak saat build dengan `SITE_DATA_URL` diisi: build gagal dengan pesan jelas, dan snapshot tidak ditimpa. Diuji di Task 5.

---

## File Structure

| File | Tanggung jawab |
|---|---|
| `apps-script/Logic.js` | Fungsi murni: header ke objek, penyaringan, pembentukan payload, cek data pribadi, escape HTML. Tanpa API Google |
| `apps-script/Code.js` | Menu, Pratinjau, Publikasikan, `doGet`, dispatch GitHub. Memanggil Logic.js |
| `apps-script/appsscript.json` | Manifest (V8, timezone `Asia/Jakarta`, webapp) |
| `apps-script/README.md` | Cara pasang untuk pemilik |
| `tests/apps-script/load-logic.ts` | Memuat Logic.js ke `vm` context untuk tes |
| `tests/apps-script/testimonials.test.ts`, `traktir.test.ts` | Tes Logic.js |
| `src/lib/api/parse.ts` | + `parseSiteData` |
| `src/lib/api/types.ts` | + tipe `SiteData` |
| `src/data/site-data.snapshot.json` | Snapshot yang di-commit (kosong) |
| `src/lib/site-data.ts` | `getSiteData()`: snapshot, atau mock di dev/staging kalau kosong |
| `scripts/fetch-site-data.ts` | Prebuild: fetch `SITE_DATA_URL`, validasi, tulis snapshot |
| `src/components/home/Testimonials.tsx`, `TraktirLeaderboard.tsx` | Menerima data lewat props |
| `src/app/page.tsx` | Memanggil `getSiteData()` dan meneruskan props |
| `src/lib/api/client.ts` | Hapus `getTestimonials`, `getTraktir` |
| `.github/workflows/publish-data.yml` | Build dan deploy production tanpa versioning |

---

### Task 1: Logic.js, bagian umum dan testimoni

**Files:**
- Create: `apps-script/Logic.js`, `tests/apps-script/load-logic.ts`
- Test: `tests/apps-script/testimonials.test.ts`

**Interfaces:**
- Produces (fungsi global di Logic.js, JavaScript biasa tanpa `import`/`export` karena Apps Script menggabungkan semua file):
  - `rowsToObjects(values: unknown[][]): Record<string, unknown>[]`: baris 1 jadi header (di-trim), header kosong dilewati, baris yang semua selnya kosong dibuang. `[]` atau `undefined` menghasilkan `[]`.
  - `cellText(v: unknown): string`: `null`/`undefined` jadi `''`. Date (dicek dengan `Object.prototype.toString.call(v) === '[object Date]'`) jadi ISO. Selain itu `String(v).trim()`.
  - `toIso(v: unknown): string | null`: Date jadi `toISOString()`. String dengan `Z` atau offset `±hh:mm` diparse apa adanya. String tanpa zona (`YYYY-MM-DD HH:mm:ss` atau `YYYY-MM-DDTHH:mm:ss(.sss)`) dianggap `+07:00`. Selain itu `null`.
  - `shortHash(s: string): string`: FNV-1a 32-bit, 8 digit hex huruf kecil.
  - `shortenName(raw: string): string`: lihat tes.
  - `buildTestimonials(v1Values: unknown[][], v2Values: unknown[][], limit?: number): Testimonial[]` (default `limit` 30). `Testimonial` = `{ id, name, label: string|null, message, created_at }`.
- `tests/apps-script/load-logic.ts` meng-export `loadLogic(): LogicApi`. Baca `apps-script/Logic.js`, jalankan dengan `vm.createContext({})` + `vm.runInContext`, lalu kembalikan context dengan tipe `LogicApi` (deklarasikan signature di atas di file ini). Hasil fungsi dibandingkan setelah `JSON.parse(JSON.stringify(x))`, karena objek dari realm lain.

- [ ] **Step 1: Tulis tes yang gagal** di `tests/apps-script/testimonials.test.ts`

```ts
const L = loadLogic()
const plain = <T,>(x: T): T => JSON.parse(JSON.stringify(x))
const V1_HEAD = ['', 'Time', 'MsgSource', 'Name', 'Phone', 'Message', 'ExtraInfo', 'Tag', 'Status', 'DevNotes', 'NamaTampil']
const V2_HEAD = ['ID', 'Time', 'MsgSource', 'Name', 'Email', 'Phone', 'Message', 'ExtraInfo', 'Tag', 'Status', 'DevNotes', 'NamaTampil']

it('shortenName', () => {
  expect(L.shortenName('Gabriel Nauly T.')).toBe('Gabriel N.')
  expect(L.shortenName('Fadil')).toBe('Fadil')
  expect(L.shortenName('  ')).toBe('Suikahabat')
  expect(L.shortenName('.')).toBe('Suikahabat')
  expect(L.shortenName('~~')).toBe('Suikahabat')
  expect(L.shortenName('~canvaaa')).toBe('~canvaaa')
})

it('toIso treats zoneless strings as WIB and accepts cross-realm Dates', () => {
  expect(L.toIso('2024-09-22 21:21:28')).toBe('2024-09-22T14:21:28.000Z')
  expect(L.toIso('2025-04-20T12:52:40.300Z')).toBe('2025-04-20T12:52:40.300Z')
  expect(L.toIso(new Date('2024-10-01T11:38:10Z'))).toBe('2024-10-01T11:38:10.000Z')
  expect(L.toIso('bukan tanggal')).toBeNull()
})

it('keeps only Tampil rows from v1 and v2, newest first, without personal data', () => {
  const v1 = [V1_HEAD,
    ['#', '2024-10-01 18:38:10', '120363@g.us', 'Gabriel Nauly T.', '+62812', 'bot keren', '', '-', ' tampil ', '', ''],
    ['#', '2024-10-02 10:00:00', '6281@c.us', 'Jay', '+62813', 'spam', '', '-', '', '', '']]
  const v2 = [V2_HEAD,
    ['qiaCOYa7', '2025-04-20T12:52:40.300Z', 'SUIKA_BOT', 'Subhan S', '', '+62814', 'mantap', '{"chatId":"1203@g.us","groupName":"suika tess"}', 'None', 'Tampil', '', 'Subhan']]
  const out = plain(L.buildTestimonials(v1, v2))
  expect(out).toEqual([
    { id: 'qiaCOYa7', name: 'Subhan', label: 'Pengguna grup', message: 'mantap', created_at: '2025-04-20T12:52:40.300Z' },
    { id: `v1_${L.shortHash('2024-10-01 18:38:10|120363@g.us')}`, name: 'Gabriel N.', label: 'Pengguna grup', message: 'bot keren', created_at: '2024-10-01T11:38:10.000Z' },
  ])
  expect(JSON.stringify(out)).not.toMatch(/62812|@g\.us|@c\.us/)
})

it('labels: @c.us is Chat pribadi, unknown source is null', () => { /* v1 '6281@c.us' -> 'Chat pribadi'; v1 'SUIKA_BOT' -> null; v2 ExtraInfo '{}' -> null; v2 chatId '...@c.us' -> 'Chat pribadi' */ })
it('missing NamaTampil or Status column does not throw', () => { /* v1 header without NamaTampil -> shortened name; header without Status -> [] */ })
it('skips rows with empty message and caps at limit', () => { /* 35 Tampil rows -> 30; limit 2 -> 2 */ })
it('missing tab (empty values) gives []', () => { expect(plain(L.buildTestimonials([], []))).toEqual([]) })
```

Isi kerangka `/* ... */` dengan baris data dan `expect` sesuai komentarnya.

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/apps-script/testimonials.test.ts`
Expected: FAIL (`apps-script/Logic.js` tidak ditemukan).

- [ ] **Step 3: Implementasi** fungsi di Interfaces ke `apps-script/Logic.js`.

Aturan yang tidak ditentukan oleh tes:
- `shortenName`: nama yang tanpa huruf atau angka (`/[\p{L}\p{N}]/u` tidak cocok) jadi "Suikahabat". Dua kata atau lebih jadi kata pertama + huruf/angka pertama kata kedua + `.`.
- `id` v1: `v1_` + `shortHash(cellText(Time) + '|' + cellText(MsgSource))`.
- Label v1: dari akhiran `MsgSource`.
- Label v2: `JSON.parse(ExtraInfo)` dalam try. `groupName` terisi atau `chatId` berakhiran `@g.us` jadi grup. `chatId` berakhiran `@c.us` jadi pribadi. Selain itu `null`.
- `name`: `NamaTampil` terisi dipakai apa adanya. Kalau tidak, `shortenName(Name)`.
- Baris tanpa `created_at` valid tetap ikut, diurutkan paling bawah, dengan `created_at: ''`.

- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/apps-script/testimonials.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps-script/Logic.js tests/apps-script/load-logic.ts tests/apps-script/testimonials.test.ts
git commit -m "feat(data): add apps script testimonial filtering"
```

---

### Task 2: Logic.js, Traktir, payload, dan pengaman

**Files:**
- Modify: `apps-script/Logic.js`, `tests/apps-script/load-logic.ts` (tambah signature)
- Test: `tests/apps-script/traktir.test.ts`

**Interfaces:**
- Consumes: `rowsToObjects`, `cellText`, `toIso`, `buildTestimonials` dari Task 1.
- Produces:
  - `normalizePhone(v: unknown): string`: hanya digit, awalan `0` jadi `62`.
  - `buildTraktir(values: unknown[][], nowIso: string, limit?: number): Traktir` (default 10). `Traktir` = `{ updated_at, items: { rank, name, total_amount, count }[] }`.
  - `buildPayload(v1: unknown[][], v2: unknown[][], traktir: unknown[][], nowIso: string): SitePayload` = `{ published_at: nowIso, testimonials, traktir }`.
  - `findPersonalData(payload: SitePayload): string[]`: daftar string yang cocok `/(\+?62|0)\s?8[\d\s-]{7,}/` atau `/@(c|g)\.us/`, dicari di setiap string `name` dan `message`. Kosong berarti aman.
  - `escapeHtml(s: string): string`: untuk `& < > " '`.

- [ ] **Step 1: Tulis tes yang gagal** di `tests/apps-script/traktir.test.ts`

```ts
const HEAD = ['ID', 'Nama', 'Phone', 'Amount', 'Status', 'createdAt', 'updatedAt', '', 'NamaTampil', 'Sembunyikan']
const row = (nama: string, phone: string, amount: unknown, created: string, extra: Partial<{ status: string; tampil: string; hide: boolean }> = {}) =>
  [`x-${phone}`, nama, phone, amount, extra.status ?? 'Settlement', created, created, '', extra.tampil ?? '', extra.hide ?? false]

it('groups by phone, sums Settlement only, ranks top 10', () => {
  const v = [HEAD,
    row('sukoi', '+628118104032', 20000, '2024-04-07 23:31:41'),
    row('sukoi', '628118104032', 20000, '2024-05-02 07:25:20'),
    row('sukoi', '08118104032', '8000', '2024-05-23 09:08:19'),
    row('arlecchino', '+6281219449492', 100000, '2024-04-06 22:12:43'),
    row('xhae', '+6285691947512', 5000, '2024-04-07 06:14:28', { status: 'Pending' })]
  expect(plain(L.buildTraktir(v, '2026-12-22T10:00:00.000Z'))).toEqual({
    updated_at: '2026-12-22T10:00:00.000Z',
    items: [
      { rank: 1, name: 'arlecchino', total_amount: 100000, count: 1 },
      { rank: 2, name: 'sukoi', total_amount: 48000, count: 3 },
    ],
  })
})

it('name precedence: latest NamaTampil, then latest non-Anonim Nama, then Anonim', () => {
  /* phone A: 'Anonim' (newest) + 'xhae' (older) -> 'xhae'
     phone B: 'nigga' with NamaTampil 'Donatur' -> 'Donatur'
     phone C: only 'Anonim' rows, big total -> appears as 'Anonim' */
})
it('Sembunyikan rows are excluded; TRUE as string also counts', () => { /* hide: true and 'TRUE' */ })
it('invalid or empty Amount rows are skipped', () => { /* '', 'abc', null -> skipped; '5000' -> counted */ })
it('tie on total: earlier last transaction ranks higher', () => { /* two phones 5000 each, created 2024-04-07 vs 2024-03-22 -> 2024-03-22 first */ })
it('missing NamaTampil/Sembunyikan columns and missing tab do not throw', () => { /* HEAD without the two columns; [] -> items [] */ })
it('payload never contains phone numbers or IDs', () => {
  const p = L.buildPayload([], [], [HEAD, row('sukoi', '+628118104032', 20000, '2024-04-07 23:31:41')], '2026-12-22T10:00:00.000Z')
  expect(JSON.stringify(p)).not.toMatch(/8118104032|x-/)
  expect(plain(L.findPersonalData(p))).toEqual([])
})
it('findPersonalData flags phone-like text in messages and names', () => {
  const p = { published_at: '', testimonials: [{ id: '1', name: 'A', label: null, message: 'chat aku 0812 3456 7890', created_at: '' }], traktir: { updated_at: '', items: [{ rank: 1, name: '6281234567890', total_amount: 1, count: 1 }] } }
  expect(plain(L.findPersonalData(p))).toHaveLength(2)
})
it('escapeHtml', () => { expect(L.escapeHtml(`<b a="x">&'`)).toBe('&lt;b a=&quot;x&quot;&gt;&amp;&#39;') })
```

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/apps-script/traktir.test.ts`
Expected: FAIL (`buildTraktir is not a function`).

- [ ] **Step 3: Implementasi** fungsi di Interfaces.

Aturan:
- `Sembunyikan` dianggap tercentang kalau nilainya `true` atau teks `true` (tidak peka huruf besar).
- Nama "Anonim" dibandingkan setelah trim, tidak peka huruf besar.
- "Terbaru" ditentukan oleh `toIso(createdAt)`.
- Baris dengan phone kosong dilewati.
- Urutan: `total_amount` turun, lalu ISO transaksi terakhir naik.

- [ ] **Step 4: Jalankan semua tes Apps Script**

Run: `npx vitest run tests/apps-script`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add apps-script/Logic.js tests/apps-script
git commit -m "feat(data): add apps script traktir leaderboard and personal data guard"
```

---

### Task 3: Code.js, manifest, dan panduan pemasangan

**Files:**
- Create: `apps-script/Code.js`, `apps-script/appsscript.json`, `apps-script/README.md`
- Modify: `eslint.config.mjs` (nama file sesuai yang ada)

**Interfaces:**
- Consumes: `buildPayload`, `findPersonalData`, `escapeHtml` dari Task 2.
- Produces (perilaku yang diandalkan Task 5):
  - `doGet()` mengembalikan `ContentService` JSON berisi `_publikasi!A1`. Kalau kosong: `{"published_at":null,"testimonials":[],"traktir":{"updated_at":null,"items":[]}}`.

- [ ] **Step 1: Implementasi `apps-script/Code.js`**
  - `onOpen()`: menu `SuikaBot` berisi `Pratinjau` (`showPreview`) dan `Publikasikan` (`publish`).
  - `readTab_(name: string): unknown[][]`: `getDataRange().getValues()`. Tab tidak ada menghasilkan `[]`.
  - `currentPayload_()`: `buildPayload(readTab_('Feedback v1'), readTab_('Feedback v2'), readTab_('Traktir'), new Date().toISOString())`.
  - `showPreview()`: dialog `HtmlService` (lebar 640) berisi jumlah dan daftar testimoni (nama, label, pesan), tabel top 10 Traktir, dan peringatan `findPersonalData` kalau ada. Semua teks lewat `escapeHtml`.
  - `publish()`:
    1. Konfirmasi lewat `ui.alert` YES_NO.
    2. Kalau `findPersonalData` tidak kosong, batalkan dan tampilkan daftar temuannya.
    3. Kalau `JSON.stringify` lebih dari 45000 karakter, batalkan.
    4. Tulis ke `_publikasi!A1`. Buat tabnya kalau belum ada, lalu `hideSheet()`.
    5. `UrlFetchApp.fetch('https://api.github.com/repos/SuikaStudio/SuikaBot-LandingPage-FE/dispatches', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, payload: JSON.stringify({ event_type: 'site-data-published' }), muteHttpExceptions: true })`.
    6. Kode 204 dianggap berhasil. Selain itu tampilkan kode dan isi responsnya.
    7. Token kosong: data tetap tersimpan, tapi pengguna diberi tahu bahwa `GITHUB_TOKEN` belum diisi.
  - Copy dialog (Indonesia, tanpa em dash):
    - Berhasil: "Data tersimpan. Website sedang di-build ulang, biasanya selesai dalam beberapa menit."
    - Diblokir: "Publikasi dibatalkan. Ada teks yang mirip nomor HP: …"
- [ ] **Step 2: `appsscript.json`**: `timeZone: "Asia/Jakarta"`, `runtimeVersion: "V8"`, `exceptionLogging: "STACKDRIVER"`, `webapp: { executeAs: "USER_DEPLOYING", access: "ANYONE_ANONYMOUS" }`, `oauthScopes`: spreadsheets.currentonly, script.external_request, script.container.ui.
- [ ] **Step 3: ESLint**: tambah blok untuk `apps-script/**/*.js` dengan `languageOptions.globals` (`SpreadsheetApp`, `HtmlService`, `ContentService`, `UrlFetchApp`, `PropertiesService`, dan fungsi dari Logic.js sebagai `readonly`). Matikan `no-unused-vars` untuk fungsi entry point (`onOpen`, `doGet`, `showPreview`, `publish`).
- [ ] **Step 4: `apps-script/README.md`**: langkah dari spec bagian 9 sebagai daftar bernomor. Tambahkan:
  - Kolom yang perlu dibuat per tab.
  - Cara menyalin `Logic.js` dan `Code.js` sebagai dua file script, dan `appsscript.json` lewat Project Settings → "Show manifest".
  - Deploy ulang dengan "Manage deployments → Edit → New version" setiap kali kode berubah, supaya URL tetap sama.
  - Peringatan bahwa token disimpan di Script Properties, bukan di sel.
- [ ] **Step 5: Verifikasi**

Run: `npm run lint`
Expected: lulus tanpa error di `apps-script/`.

- [ ] **Step 6: Commit**

```bash
git add apps-script eslint.config.mjs
git commit -m "feat(data): add apps script menu, publish and web app"
```

---

### Task 4: Tipe, parser, dan snapshot data situs

**Files:**
- Modify: `src/lib/api/types.ts`, `src/lib/api/parse.ts`
- Create: `src/data/site-data.snapshot.json`, `src/lib/site-data.ts`
- Test: `tests/lib/api/parse.test.ts`, `tests/lib/site-data.test.ts`

**Interfaces:**
- Produces:
  - `type SiteData = { published_at: string | null; testimonials: Testimonial[]; traktir: Traktir }` di `types.ts`.
  - `parseSiteData(json: unknown): SiteData` di `parse.ts`. Bukan objek, `testimonials` bukan array, atau `traktir` tidak valid menghasilkan error yang sama dengan parser lain (`shape(...)`). Memakai `parseTestimonials` dan `parseTraktir`. Dua parser itu memakai `unwrap`, yang mewajibkan kunci `data`, jadi panggil dengan `parseTestimonials({ data: x.testimonials })` dan `parseTraktir({ data: x.traktir })`. Root boleh berupa payload langsung atau dibungkus `{ data: payload }`.
  - `getSiteData(): SiteData` di `src/lib/site-data.ts`. Hasilnya `parseSiteData(snapshot)`. Kalau `published_at === null` dan `(process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_SITE_ENV !== 'production')` (tulis literal, seperti di `client.ts`), testimoni dan traktir diisi dari `@/mocks/testimonials.json` dan `@/mocks/traktir.json`.
  - Isi `site-data.snapshot.json` yang di-commit: `{"published_at":null,"testimonials":[],"traktir":{"updated_at":null,"items":[]}}`.

- [ ] **Step 1: Tulis tes yang gagal**
  - `parse.test.ts`:
    - `parseSiteData` menerima payload contoh dari spec bagian 7.
    - Payload itu juga diterima kalau dibungkus `{ data: ... }`.
    - `'x'`, `{}`, `{ testimonials: 'no', traktir: {} }` melempar error.
  - `site-data.test.ts`:
    - `vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')` + `vi.stubEnv('NODE_ENV', 'production')` dengan snapshot kosong: `testimonials` `[]`, `traktir.items` `[]`.
    - Dengan `NODE_ENV` `development`: testimoni pertama punya `id` `mock_1`.
    - Penjaga: file `src/data/site-data.snapshot.json` yang dibaca dengan `readFileSync` harus punya `published_at` `null`. Pesan gagal: "site-data.snapshot.json berisi data hasil build. Kembalikan dengan: git checkout src/data/site-data.snapshot.json".
- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/lib/api/parse.test.ts tests/lib/site-data.test.ts`
Expected: FAIL (`parseSiteData` / `getSiteData` tidak ada).

- [ ] **Step 3: Implementasi** sesuai Interfaces.
- [ ] **Step 4: Jalankan, pastikan lulus**

Run: `npx vitest run tests/lib`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/api/types.ts src/lib/api/parse.ts src/lib/site-data.ts src/data/site-data.snapshot.json tests/lib
git commit -m "feat(data): add site data snapshot and parser"
```

---

### Task 5: Prebuild `fetch-site-data`

**Files:**
- Create: `scripts/fetch-site-data.ts`
- Modify: `package.json` (`prebuild`)
- Test: `tests/scripts/fetch-site-data.test.ts`

**Interfaces:**
- Consumes: `parseSiteData` (Task 4), respons `doGet` (Task 3).
- Produces:
  - `resolveSiteData(url: string | null, fetched: { ok: true; body: string } | { ok: false; reason: string } | null): { action: 'keep' } | { action: 'write'; data: SiteData } | { action: 'fail'; message: string }`
  - `main()`: muat `.env` seperti `fetch-commands.ts`, lalu baca `process.env.SITE_DATA_URL`.
    - `keep`: tulis log "[fetch-site-data] SITE_DATA_URL kosong, memakai snapshot yang di-commit." lalu exit 0.
    - `write`: tulis `JSON.stringify(data, null, 2) + '\n'` ke snapshot, lalu exit 0.
    - `fail`: `console.error(message)` lalu exit 1.
  - Fetch: `AbortSignal.timeout(15_000)`, `redirect: 'follow'` (Web App Apps Script me-redirect ke googleusercontent), baca `res.text()`. Status non-2xx dianggap `ok: false`.

- [ ] **Step 1: Tulis tes yang gagal**

```ts
it('keeps the committed snapshot without a URL', () => {
  expect(resolveSiteData(null, null)).toEqual({ action: 'keep' })
})
it('writes valid data', () => {
  const r = resolveSiteData('https://x', { ok: true, body: JSON.stringify(validPayload) })
  expect(r.action).toBe('write')
})
it('fails on network error, HTML body, broken JSON, or wrong shape', () => {
  for (const f of [
    { ok: false as const, reason: 'timeout' },
    { ok: true as const, body: '<!DOCTYPE html><html>Sign in</html>' },
    { ok: true as const, body: '{"published_at":' },
    { ok: true as const, body: '{"testimonials":"no"}' },
  ]) {
    const r = resolveSiteData('https://x', f)
    expect(r.action).toBe('fail')
    if (r.action === 'fail') expect(r.message).toMatch(/^\[fetch-site-data\]/)
  }
})
it('accepts an unpublished (empty) payload', () => {
  expect(resolveSiteData('https://x', { ok: true, body: '{"published_at":null,"testimonials":[],"traktir":{"updated_at":null,"items":[]}}' }).action).toBe('write')
})
```

Pesan untuk body HTML harus menyebut "bukan JSON, cek deploy Web App dan aksesnya (Anyone)".

- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/scripts/fetch-site-data.test.ts`
Expected: FAIL (modul tidak ada).

- [ ] **Step 3: Implementasi** sesuai Interfaces. Pakai guard entry yang sama dengan `fetch-commands.ts`.
- [ ] **Step 4: `package.json`**: `"prebuild": "tsx scripts/fetch-commands.ts && tsx scripts/fetch-site-data.ts"`.
- [ ] **Step 5: Verifikasi**

Run: `npx vitest run tests/scripts` lalu `npm run build` (tanpa `SITE_DATA_URL`)
Expected: tes PASS. Build lulus dan menampilkan log "SITE_DATA_URL kosong". `git status` tidak menunjukkan perubahan di `src/data/site-data.snapshot.json`.

- [ ] **Step 6: Commit**

```bash
git add scripts/fetch-site-data.ts package.json tests/scripts/fetch-site-data.test.ts
git commit -m "feat(data): fetch published site data at build time"
```

---

### Task 6: Komponen menerima data lewat props

**Files:**
- Modify: `src/components/home/Testimonials.tsx`, `src/components/home/TraktirLeaderboard.tsx`, `src/app/page.tsx`, `src/lib/api/client.ts`
- Test: `tests/components/home/Testimonials.test.tsx`, `tests/components/home/TraktirLeaderboard.test.tsx`, `tests/lib/api/client.test.ts`

**Interfaces:**
- Consumes: `getSiteData()` (Task 4).
- Produces:
  - `Testimonials({ items }: { items: Testimonial[] })`
  - `TraktirLeaderboard({ data }: { data: Traktir })`
  - Export lain (`TRAKTIR_COMMAND`, `avatarPlaceholder`) tetap.

- [ ] **Step 1: Ubah tes komponen** supaya me-render dengan props, bukan mock `getTestimonials`/`getTraktir`. Mock `getBots` untuk tombol CTA tetap.
  - Hapus tes skeleton/loading dan error/retry.
  - Kasus kosong:
    - `<Testimonials items={[]} />` menampilkan "Kirim .feedback di SuikaBot, pesan terpilih bisa tampil di sini."
    - `<TraktirLeaderboard data={{ updated_at: null, items: [] }} />` menampilkan "Belum ada traktir yang tercatat. Mau jadi yang pertama?"
  - Kasus berisi: assertion yang sudah ada dipertahankan, tapi dijalankan **sinkron** (tanpa `findBy`/`await`). Ini membuktikan isinya ada di render pertama, sama dengan HTML hasil build.
  - Di `client.test.ts`, hapus tes untuk `getTestimonials` dan `getTraktir`.
- [ ] **Step 2: Jalankan, pastikan gagal**

Run: `npx vitest run tests/components/home/Testimonials.test.tsx tests/components/home/TraktirLeaderboard.test.tsx`
Expected: FAIL (komponen masih fetch, isi belum ada saat render pertama).

- [ ] **Step 3: Implementasi**
  - Dua komponen membaca props. `useRemote`, `Skeleton`, `SectionState`, dan import `client` yang tidak terpakai dihapus.
  - Animasi masuk, kontrol pause, dan reduced motion di Testimonials tetap.
  - `page.tsx`: `const site = getSiteData()`, lalu `<Testimonials items={site.testimonials} />` dan `<TraktirLeaderboard data={site.traktir} />`, tetap di dalam `Deferred`.
  - `client.ts`: hapus `getTestimonials`, `getTraktir`, `emptyTraktir`, dan import yang tidak terpakai.
- [ ] **Step 4: Verifikasi**

Run: `npm run lint && npm run typecheck && npm test && npm run build`, lalu `grep -c "Contoh Rani" out/index.html`
Expected: semua lulus dan grep menghasilkan angka ≥ 1. Build lokal berjalan sebagai staging dengan snapshot kosong, jadi mock testimoni ikut ter-render di HTML. Itu bukti datanya dirender statis.

Setelah itu cek manual dengan `npx serve out` di lebar 375px dan desktop, dalam tema gelap dan terang: dua section tampil tanpa skeleton.

- [ ] **Step 5: Commit**

```bash
git add src/components/home src/app/page.tsx src/lib/api/client.ts tests/components/home tests/lib/api/client.test.ts
git commit -m "feat(home): render testimonials and traktir from build-time data"
```

---

### Task 7: Workflow publikasi dan dokumentasi

**Files:**
- Create: `.github/workflows/publish-data.yml`
- Modify: `README.md`, `AGENTS.md`

- [ ] **Step 1: `publish-data.yml`**
  - `name: Publish Site Data`.
  - `on: repository_dispatch: types: [site-data-published]` dan `workflow_dispatch`.
  - `permissions: contents: read`. `concurrency: group: pages-prod, cancel-in-progress: false`.
  - Satu job `environment: production`:
    - `actions/checkout@v4` dengan `ref: main`.
    - Node 22, `npm install`.
    - Lint, typecheck, test.
    - Langkah "Create .env" disalin persis dari `deploy-prod.yml`.
    - `npm run build`.
    - Langkah "Assert production output" disalin persis dari `deploy-prod.yml`.
    - `cloudflare/wrangler-action@v3` dengan `pages deploy out --project-name=${{ secrets.CLOUDFLARE_PROJECT_NAME }} --branch=main`.
  - Tanpa versioning dan tanpa release.
- [ ] **Step 2: Validasi**

Run: `npx --yes @action-validator/cli .github/workflows/publish-data.yml` (kalau tidak tersedia, cek YAML dengan `node -e "require('yaml')"` atau `npx yaml-lint`)
Expected: valid.

- [ ] **Step 3: README**
  - Tabel Environment: tambah `SITE_DATA_URL` ("URL Web App Apps Script. Kosong berarti testimoni dan traktir memakai snapshot yang di-commit, atau data contoh di dev/staging").
  - Tabel Deploy: tambah baris `publish-data.yml` (pemicu: tombol Publikasikan di spreadsheet atau Run workflow).
  - Struktur: tambah `apps-script/`.
  - Catatan: `src/data/site-data.snapshot.json` ditimpa saat build. Jangan commit hasilnya.
  - Endpoint `/web/testimonials` dan `/web/traktir-leaderboard` dihapus dari daftar endpoint API.
- [ ] **Step 4: AGENTS.md**: satu baris di bagian Code: "Testimonials and Traktir come from the spreadsheet via `apps-script/` and `scripts/fetch-site-data.ts` at build time, not from the API; see the design in `docs/superpowers/specs/2026-12-22-data-feedback-traktir-design.md`."
- [ ] **Step 5: Verifikasi akhir**

Run: `npm run lint && npm run typecheck && npm test && npm run build`
Expected: semua lulus.

- [ ] **Step 6: Commit**

```bash
git add .github/workflows/publish-data.yml README.md AGENTS.md
git commit -m "ci(deploy): add publish-data workflow for spreadsheet updates"
```
