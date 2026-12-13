# Design

## Context

Run control is a dependency-free Node server (`server.mjs`) that serves static files from `public/` and proxies `/api/*` to the runner. Page routes are mapped to HTML files through a fixed `PAGES` table (`/runs/new` → `new-run.html`). Each page has a pure view module that the node tests share (`runs-view.js`, `new-run-view.js`) and a thin browser script (`app.js`, `new-run.js`). The list polls every 3 s and shows a banner when the runner is unreachable.

## Goals / Non-Goals

**Goals:**
- One static HTML page serves every `/runs/<id>`. The browser script reads the id from the URL.
- Reuse the list's status labels, date format, name lookup and escaping, so the list and the run page always agree.

**Non-Goals:**
- No server-side rendering and no check that the id exists on the server. The page asks the runner.
- No phases, results, retry or attempt display (later tickets).

## Decisions

- **Routing**: `serveStatic` maps any path matching `^/runs/[^/]+/?$`, except `new`, to `/run.html`. The `PAGES` lookup runs first, so `/runs/new` keeps its page. Deeper paths such as `/runs/a/b` still give 404. Alternative considered: hash or query routing (`/run.html?id=`). Rejected because the PO asked for `/runs/<id>`.
- **Id from the URL**: `run.js` takes the last non-empty path segment and `decodeURIComponent`s it. It then fetches `/api/v1/runs/${encodeURIComponent(id)}`, so an odd id cannot change the proxied path.
- **Pure module `public/run-view.js`**: exports `RUN_FIELDS` (`['Run','Case','Harness','Approach','Model','Status','Created']`), `runDetails(run, catalogue)` → ordered `[name, value]` pairs, and `renderRun(run, catalogue)` → HTML (escaped label heading plus a `<dl>`). It also exports `renderNotFound()` → "Run not found" plus `<a href="/">Runs</a>`, and `runIdFromPath(pathname)`. It imports `statusLabel`, `formatCreated`, `nameOf` and `escapeHtml` from `runs-view.js`.
- **Missing catalogue values (shared)**: `runs-view.js` exports `MISSING = '—'`. `nameOf(map, id)` returns the catalogue name, or `MISSING` when the id is unknown or absent. It never returns the id. The list and the run page both use it, so they apply the "never ids, unknown shows —" rule the same way. `hasUnknownIds` and the once-a-minute catalogue reload stay, so a newly added catalogue entry replaces "—" with its name. The catalogue gains an `approaches` map, loaded from `GET /v1/approaches`.
- **Refresh**: poll every 3 s, as the list does. Re-render only when the HTML changes, so text selection is not disturbed. Set `document.title` to `<label> · Run control`. On 404, render not-found and stop polling: the runner has no delete, so a missing run stays missing. Other failures (network or 5xx) show the "Cannot reach the runner. Retrying…" banner, keep the last render and keep polling. Catalogue reload on unknown ids follows the list's rule (at most once a minute).
- **List links**: `renderRunsTable` wraps the id and the label in `<a href="/runs/<encoded id>">`. The rest of the row stays plain, per the PO. These are normal anchors, so ctrl/middle-click work natively.
- **Redirect after start**: `new-run.js` reads the 201 body and goes to `/runs/${encodeURIComponent(run.id)}`. If the body has no id (it should not happen), it falls back to `/`.
- **Navigation**: `run.html` has the same header nav as the other pages. No item is marked `aria-current`, because the run page is neither "Runs" nor "New run".

## Risks / Trade-offs

- [The fake runner adds a run a moment before the page loads] → none: `POST` returns the stored run, and `GET /v1/runs/{id}` serves it at once.
- [Catalogue fails but the run loads] → the run is not shown until the catalogue loads, which matches the list's behaviour. The banner explains the delay.
- [The list spec's "new run is first row after start" scenario is replaced] → covered by the run-start delta. The list still shows the run when the user goes back.
