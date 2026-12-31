# MGDS Web

mgdsw is the static web client for the MGDS community platform. It reads public
data from the `mgdsc` HTTP API: Minecraft maps, Minecraft worlds, Minecraft
screenshots, and Minecraft server availability. The interface is in Russian, while project documentation
is in English.

## Stack

- Vite + TypeScript
- Plain DOM, no UI framework
- Plain CSS (mobile-first, system fonts, automatic light/dark color scheme)
- History API routing: `/`, `/community/maps`, `/community/maps/:slug`,
  `/community/worlds`, `/community/worlds/:slug`, `/community/screenshots`,
  `/community/instructions`, `/community/instructions/:slug`, `/servers`,
  `/product/hugging-face`, `/product/github`, `/404` (legacy `/maps`,
  `/maps/:slug`, `/worlds`, `/worlds/:slug`, `/screenshots`, `/instructions`,
  `/instructions/:slug` are kept as aliases; old `#/...` links are redirected
  to clean paths on load)
- Vitest for unit tests
- Read-only API access: only HTTP `GET` requests

## Commands

Run from `mgdsw/`:

```sh
npm install
npm run dev        # start Vite dev server with API proxy
npm run build         # production build into dist/
npm run build:single  # single-file build into dist-single/index.html
npm run preview       # preview production build locally
npm run typecheck  # TypeScript check without emitting
npm test           # run unit tests once
```

## Environment variables

Copy `.env.example` to `.env` and adjust if needed.

| Variable                   | Default   | Description                                                                 |
| -------------------------- | --------- | --------------------------------------------------------------------------- |
| `VITE_MGDSC_API_BASE`      | `/api/v0` | Base URL of the `mgdsc` API. Must not contain a hardcoded production host.  |
| `VITE_DISCORD_INVITE_URL`  | empty     | Discord invite URL. If empty, the "Присоединиться" button is not rendered.  |

## Development API proxy

The public API at `https://maxgds.org` does not send CORS headers, so
the browser cannot call it directly from another origin. In development, Vite
forwards `/api/v0` to `https://maxgds.org` while preserving the path
(see `vite.config.ts`). The frontend always requests the relative
`VITE_MGDSC_API_BASE` (`/api/v0` by default), never the public host directly.

## Production deployment

In production, the built `dist/` directory is served as static files, and
nginx must reverse-proxy `/api/` to the `mgdsc` API on the same origin so the
frontend continues to request the relative `/api/v0` path. The existing
`nginx_example_config.conf` already demonstrates the `/api/` proxy block;
adapt `proxy_pass` to point to the real `mgdsc` upstream.

Routing uses the History API, so nginx must fall back to `index.html` for
unknown paths. The `nginx_example_config.conf` contains the required rule:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

## Single-file build

`npm run build:single` creates `dist-single/index.html` with all JavaScript
and CSS inlined into one HTML file and no image files. It can be opened
directly or hosted as a standalone page. API requests still use `VITE_MGDSC_API_BASE`
(`/api/v0` by default); when opened via `file://`, dynamic API data such as
the footer version is unavailable and hidden, while the home page itself
renders fully. Internal navigation requires an HTTP server with the SPA
fallback rule described above.

## Implemented pages

- `/` — home page: dot-matrix MGDS logo and community description.
  The footer contains GitHub and Hugging Face links and the API version.
- `/community/maps` (alias `/maps`) — maps catalog with client-side search
  by name, authors, description, and Minecraft version.
- `/community/maps/:slug` (alias `/maps/:slug`) — map details, metadata,
  and download link (disabled for `preview: true` or when no archive hash is
  present).
- `/community/worlds` (alias `/worlds`) — worlds catalog with client-side
  search.
- `/community/worlds/:slug` (alias `/worlds/:slug`) — world details and
  download link.
- `/community/screenshots` (alias `/screenshots`) — Minecraft screenshots
  gallery with client-side search by name, slug, and tags. Each card opens the
  full-size PNG; missing images fall back to a placeholder.
- `/community/instructions` (alias `/instructions`) — instructions catalog
  with client-side search over names, authors, descriptions, tags, and dates.
- `/community/instructions/:slug` (alias `/instructions/:slug`) — instruction
  metadata and safely rendered Markdown body. Missing metadata or Markdown
  shows the not-found view.
- `/servers` — server availability list with a refresh button.
- `/product/hugging-face` — Hugging Face product page: dot-network canvas,
  Models and Datasets columns loaded from the public Hugging Face API.
- `/product/github` — GitHub product page: paired mgdsc (Rust) and mgdsw
  (TypeScript) code windows, `mgdsc` and `mgdsw` cards, and Bots/Libraries
  columns loaded from the public GitHub API (`mgdsb_*` bots, `mgdsl_*`
  libraries, `mgdsb_template` excluded).
- `/404` and unknown routes — "Страница не найдена" page.
- Entity pages show "Карта не найдена" / "Мир не найден" on HTTP 404.
- Footer shows the API version from `/version` when it is available.

The header groups navigation into **Community** (Maps, Worlds, Servers) and
**Products** (Hugging Face, GitHub). The product pages make read-only `GET`
requests to the public GitHub and Hugging Face APIs, both of which allow
cross-origin browser requests. Results are cached in memory for the session
and the cache is reset on failure so retry works. The unauthenticated GitHub
API is limited to 60 requests per hour per IP; if the limit is hit, the page
shows an error state with retry while keeping the static repository cards and
profile links visible.

## Consciously not implemented

The first version intentionally omits features that have no public API support:

- modpacks / builds and news;
- member social links and guides;
- player counts;
- server addresses, Minecraft versions, whitelists, and server builds;
- Discord roles and role selection;
- authentication, registration, comments, likes, uploads, moderation, admin;
- pagination and server-side search;
- trackers, external fonts, or analytics; the only third-party requests are
  the documented read-only GitHub and Hugging Face API calls.

## Further documentation

See `docs/ARCHITECTURE.md` for module structure, data flow, error handling,
caching notes, and how to extend the client.
