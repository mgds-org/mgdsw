# Architecture

## Goals

- Read-only static client: GET requests to the `mgdsc` public API plus the
  public GitHub and Hugging Face APIs used by the product pages.
- Minimal runtime dependencies and no UI framework.
- Clear separation between API access, routing, page logic, and DOM helpers.
- Predictable error handling and no invented API fields or data.

## Module layout

```text
src/
  api/
    types.ts        Response and entity types
    url.ts          API base joining, path builders, slug encoding
    errors.ts       ApiError, HTTP/network/parse error mapping, user messages
    http.ts         Generic GET + JSON fetch wrapper (no DOM usage)
    client.ts       mgdsc endpoint functions and download URL builders
    collections.ts  Parallel metadata loading via Promise.allSettled
    github.ts       Public GitHub org repositories, parsing and bot/lib grouping
    huggingface.ts  Public Hugging Face models and datasets, parsing
  config/
    site.ts         API base, Discord URL, catalog limits
  content/
    texts.ts        Localized UI strings (English, Russian, Japanese) and status labels
  router/
    router.ts       Path route parsing and entity href builders
  components/
    dom.ts          Safe DOM creation helpers (textContent / createTextNode)
    header.ts       Header and active navigation state
    footer.ts       Footer with API version
    cards.ts        Map/world cards, metadata rows, status badge
    states.ts       Loading, empty, and error-with-retry states
    markdown.ts     Safe Markdown-to-DOM renderer and link sanitizer
    pointLogo.ts    Canvas dot-matrix MGDS logo (decorative home hero)
    neuralField.ts  Canvas dot-and-line neural network (Hugging Face page)
    codeSample.ts   Paired MGDS code windows: mgdsc in Rust, mgdsw in TypeScript (GitHub page)
  pages/
    home.ts, maps.ts, mapDetail.ts, worlds.ts, worldDetail.ts,
    screenshots.ts, instructions.ts, instructionDetail.ts, servers.ts,
    huggingFace.ts, github.ts, notFound.ts, types.ts
  utils/
    sort.ts         release_date descending sorting
  main.ts           App shell and hash route rendering
  styles.css        Global light/dark black-and-white styles
```

Components and pages never call `fetch` directly; they use functions from
`src/api/client.ts` (or `collections.ts`). The API layer never touches the DOM.

## Data flow

1. `main.ts` mounts the persistent header, `<main id="main-content">`, and
   footer once.
2. On initial load and on `popstate`/internal link clicks,
   `parsePath(location.pathname)` returns a typed `Route`. Internal clicks use
   `history.pushState`; legacy `#/...` URLs are rewritten to clean paths on
   load via `replaceState`.
3. The router resolves the matching page factory from `src/pages/*`. A page
   returns `{ element, destroy? }`.
4. The previous page's `destroy()` is called, then `<main>` is replaced with
   the new page element, and the window scrolls to the top.
5. Each page renders a loading state, calls the API module, and checks an
   `active` flag (cleared in `destroy`) before updating the DOM so stale
   responses from an already-left page are ignored.
6. Retry buttons re-run the page's load function locally.

Download links for map/world ZIP files are plain `<a href>` elements pointing
at the API's `/zip` endpoint. They are never fetched with `fetch()` because the
endpoint returns an `X-Accel-Redirect` header and the archive is delivered by
nginx. Map archives are disabled when `preview` is `true` or when
`zip_sha256` is empty.

Collection pages load the slug list first, then request each entity's
metadata with `Promise.allSettled`. If one metadata request fails, the other
entities are still shown and a notice reports the failed count. If the slug
list request itself fails, the page shows an error state with a retry button.
The screenshots catalog uses `/shared/minecraft/screenshots/list` and each
slug's `/shared/minecraft/screenshots/{slug}/yaml`; images are plain `<img>`
elements pointing at `/shared/minecraft/screenshots/{slug}/png`, which nginx
serves via `X-Accel-Redirect`, so they are never fetched with `fetch()`.
The instructions catalog uses `/shared/instructions/list` and each slug's
`/shared/instructions/{slug}/yaml`. Instruction detail pages fetch metadata
and `/shared/instructions/{slug}/markdown`, then render the Markdown body as
DOM nodes without `innerHTML`; links are restricted to safe web, mail, and
relative targets.

## Error handling

All HTTP, network, and JSON parsing failures are converted to `ApiError` in
`src/api/errors.ts`:

- `kind: "http"` with `status` and API `code` when the error body is valid JSON
  (`{ "error": "...", "message": "..." }`); non-JSON error bodies are handled
  safely without throwing.
- `kind: "network"` when `fetch` rejects.
- `kind: "parse"` when a successful response is not valid JSON or required
  response shape checks fail.

`userMessage` contains the Russian message shown to users. Entity pages check
`error.isNotFound` (HTTP 404) and render a dedicated "not found" view instead
of a generic error. The footer hides the version entirely when `/version`
fails rather than showing a placeholder.

## Caching

There is no persistent or HTTP-level caching. Pages fetch fresh data on each
visit (and server statuses on refresh), which keeps the read-only client
simple and avoids stale catalog data. The only in-memory caches are
promises for `/version` (`fetchVersionCached`) and the public GitHub/Hugging
Face lists (`fetchOrgReposCached`, `fetchHfModelsCached`,
`fetchHfDatasetsCached`). They prevent the persistent footer and repeated
product-page visits from re-requesting the same data within a session. Every
failed request resets its promise so a later retry can succeed. Anonymous
GitHub API requests are limited to 60 per hour per IP, so the GitHub page keeps
its static profile/repository cards visible even when the dynamic list fails.

## Why path routing

The site uses clean History API paths (`/community/maps/:slug`) so search
engines can index individual pages and URLs stay readable. Because routes are
resolved in the browser, nginx must serve `index.html` as a fallback for
unknown paths; `nginx_example_config.conf` uses
`try_files $uri $uri/ /index.html;` for this. Static assets that exist are
served directly. Slugs are encoded with `encodeURIComponent` when building
links and decoded per path segment during parsing; malformed encodings and
unknown paths resolve to the 404 route. Old `#/...` links are rewritten to
their clean path equivalents on load.

## Adding a page or endpoint

To add a new API endpoint:

1. Add request/response types to `src/api/types.ts`.
2. Add its path builder to `apiPaths` in `src/api/url.ts` using
   `encodeSlug()` for path parameters.
3. Add a typed function in `src/api/client.ts` using the internal `get<T>()`
   helper, validating the response shape and throwing `mapParseError` if it is
   malformed.

To add a new page:

1. Add a `Route` variant in `src/router/router.ts` and handle it in
   `parseHash()`; add an href helper if needed.
2. Add UI strings to `src/content/texts.ts`.
3. Create a page module in `src/pages/` returning `{ element, destroy? }`, with
   loading, empty, and error states, and using the API client functions.
4. Register the route in `resolvePage()` in `src/main.ts`.
5. Add unit tests for new pure routing/URL/sorting logic.
