# Design

## Context

Greenfield: `/app` holds only the OpenSpec scaffold. Node 24 is available. The npm registry is not reachable and the app must work offline, so it uses no third-party packages and no CDN assets. The runner (`/opt/runner/API.md`) serves JSON with open CORS at `http://localhost:8000`. `GET /v1/runs` already returns runs newest first. The catalogue routes give display names, and `GET /v1/models` includes deprecated models.

## Goals / Non-Goals

**Goals:**
- A small structure that later tickets (start a run, run detail, results, retry, quota) can extend.
- List logic (name lookup, status labels, time format, HTML escaping) lives in pure functions that `node --test` can test without a browser.

**Non-Goals:**
- Build tooling, frameworks, bundlers.
- Persistence: the runner is the source of truth.

## Decisions

1. **Plain Node `http` server (`server.mjs`) + static browser page.** The server serves `public/` and proxies `/api/*` → `${RUNNER_URL}/*` (default `http://localhost:8000`). The browser only talks to its own origin, so the runner address is configured in one place on the server, and swapping in the real harness later is a config change. *Alternative:* the browser calls the runner directly (CORS is open). Rejected because it hard-codes `localhost:8000` in the browser, which breaks when the app is opened from another machine.
2. **Client-side rendering with polling.** `public/app.js` loads the catalogue (cases, harnesses, models) once and fetches `/api/v1/runs` every 3 s, re-rendering the table. *Alternative:* server-side HTML plus meta refresh. Rejected: a full page reload causes flicker, and later tickets ("follow them live") need client-side updates anyway. The catalogue is reloaded when a run references an id that isn't in it yet. Polling runs as a `setTimeout` chain, so requests never overlap.
3. **Shared pure module `public/runs-view.js` (ES module).** It exports `statusLabel`, `formatCreated`, `nameOf`, `escapeHtml` and `renderRunsTable(runs, catalogue)`. The browser and `node --test` import the same file. Every runner string goes through `escapeHtml`.
4. **Order.** The page keeps the runner's order and also sorts by `created_at` descending (ties broken by id descending), so the spec holds even if a different runner orders differently.
5. **Proxy errors.** If the runner is unreachable, the proxy answers `502 {"error":"runner_unreachable"}`. On any failed fetch, the client shows a banner and keeps the last table.
6. **`start.sh`** runs `exec node /app/server.mjs` with `PORT` defaulting to 3000.

## Risks / Trade-offs

- [Polling load on the runner] → One small request every 3 s per open tab is fine for a team tool. Server-sent events can come later if needed.
- [A deprecated model could vanish from the catalogue on the real runner] → The page falls back to showing the id.
