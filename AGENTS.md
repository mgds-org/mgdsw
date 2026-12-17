# mgdsw Guidelines

This directory contains the MGDS static web client (Vite + TypeScript, plain
DOM, plain CSS, hash routing). The UI is localized; documentation is in
English.

## Commands

Run from `mgdsw/`:

- `npm install` — install dev dependencies
- `npm run dev` — start Vite dev server (proxies `/api/v0` to
  `https://mgdsc.serbekun.com`)
- `npm run build` — production build into `dist/`
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm test` — run Vitest unit tests

## Rules

- The client is read-only: use only HTTP `GET` requests to existing `mgdsc`
  endpoints. Do not invent endpoints, fields, or data.
- Keep API access in `src/api/`; components and pages must not call `fetch`
  directly, and `src/api/` must not touch the DOM.
- Never hardcode the production API host in pages or components. Use
  `VITE_MGDSC_API_BASE` via `src/config/site.ts` (default `/api/v0`).
- Do not use `innerHTML` for API data; use `textContent` or helpers from
  `src/components/dom.ts`.
- Encode slugs with `encodeURIComponent` in API paths and `#/maps/...` links.
- Interface text is localized, without emoji. Static UI strings live in
  `src/content/texts.ts`. English is the source of truth: whenever text changes,
  update all supported languages to match its meaning.
- Keep the existing black-and-white, light/dark automatic visual style and
  mobile-first layout (from 360 px).
- Do not modify `mgdsc`, nginx, or server configuration from this project.
- Do not add UI frameworks, external fonts, CDNs, or trackers.
- Do not commit secrets or `.env` files; use `.env.example` as a template.
- Do not push or deploy without an explicit request.
