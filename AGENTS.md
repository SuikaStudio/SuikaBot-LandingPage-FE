# AGENTS.md

Working rules for AI coding agents in this repo. Setup and deploy details live in [README.md](README.md); product background in [docs/PRD.md](docs/PRD.md).

## Project

Static marketing site for SuikaBot (WhatsApp bot by Suika Studio). Next.js 16 App Router with `output: 'export'`, React 19, TypeScript, Tailwind CSS 4, Vitest. No server at runtime: live data is fetched in the browser from the SuikaBot API, which lives in a separate repo (do not look for it here).

## Commands

```bash
npm run dev         # http://localhost:3000, uses src/mocks/ when NEXT_PUBLIC_API_URL is empty
npm run lint
npm run typecheck
npm test
npm run build       # prebuild refreshes src/data/commands.snapshot.json from the API if set, then exports to out/
```

Run lint, typecheck and tests before calling work done. `next dev` may generate its own AGENTS.md; this file replaces it, so keep this one.

## Code

- Pages and metadata in `src/app/`, components by area in `src/components/`, API client and parsers in `src/lib/api/`.
- Every API response goes through a parser in `src/lib/api/parse.ts`; every data section shows honest loading, empty and error states.
- Mocks stand in for the API in `next dev` and staging builds while `NEXT_PUBLIC_API_URL` is empty; production builds must never ship mock data (CI checks for it).
- Read env through `src/lib/config.ts`, not `process.env` directly. The exceptions are the literal checks in `src/lib/api/client.ts` and `src/lib/site-data.ts`, which let the bundler drop mocks from production.
- Page metadata uses `openGraphFor(path)` from `src/lib/seo.ts`, so og:url, siteName and locale stay consistent.
- Keep sections below the hero light: they hydrate through `Deferred` and skip rendering via `content-visibility`.
- Testimonials and Traktir come from the spreadsheet via `apps-script/` and `scripts/fetch-site-data.ts` at build time, not from the API; see the design in `docs/superpowers/specs/2026-12-22-data-feedback-traktir-design.md`.
- Fonts are trimmed Geist files in `src/app/fonts/`; regenerate with `scripts/subset-fonts.py` instead of importing from the `geist` package.
- Tests live in `tests/`, mirroring `src/`.

## UI and copy

- Follow the antislop skills in `.claude/skills/` (see CLAUDE.md) for UI, copy, mobile layout and code comments.
- User-facing copy is Indonesian, relaxed but tidy. No em dash.
- Placeholder people and data use names containing "Contoh"; the community name is "Suikahabat".
- Meet WCAG AA contrast and 44px tap targets.
- Respect `prefers-reduced-motion`; any motion that runs longer than 5 seconds needs a pause control.
- Dark is the default theme; check both themes and phone widths when changing UI.

## Git

- Commit format: `type(scope): message`, for example `feat(hero): ...`, `fix(app): ...`, `ci(deploy): ...`. Use `app` for changes across the whole site.
- Branches: feature work → `dev` (staging deploy) → `main` (production deploy).
- Never commit `.env` or `.claude/settings.local.json`. Do not push, merge or open PRs unless asked.
