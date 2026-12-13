# Ticket 4 — A page per run (DRAFT, pending PO answers)

## Context
Run control (`server.mjs` + vanilla SPA in `public/`) has a list view (`/`) and a New run form (`/runs/new`).
Runs can't be opened individually, and starting a run drops you back on the list. The ticket adds a run detail
page and redirects there after a successful start.

Runner facts (verified with curl): `GET /v1/runs/{id}` returns the full run object
(`id, label, config{case,harness,approach,model,protocol}, status, created_at, phases, ...`); unknown id → 404
`{"error":"not_found"}`. `server.mjs` already falls back to `index.html` for unknown paths, so no server change needed.

## Proposed approach
- **Route** `/runs/:id` (anything under `/runs/` other than `/runs/new`). Extend `currentView()` in
  `public/app.js` to return `'run'`, extend the click-interceptor's path allow-list to match it.
- **Markup** (`public/index.html`): new `<section id="run-view" hidden>` with back link "← Runs", `<h2>` label,
  status badge (reuse `.status status-*` classes + `STATUS_LABELS`), created (`formatCreated`, ISO in `title`),
  and a `<dl>` for config: Case, Harness, Approach, Model (display names via catalog, fallback to id), Protocol.
- **List**: make each row clickable — wrap the Run id (and/or label) cell in `<a href="/runs/{id}">`, plus row click
  handler for keyboard/mouse convenience.
- **Load**: `openRun(id)` → `getJSON('/v1/runs/' + encodeURIComponent(id))`; show "Run not found." on 404,
  "Can't reach the runner." on failure. Poll every `REFRESH_MS` while on the page so status stays current,
  using the existing `generation`/`timer` guard.
- **Start**: in `submitForm`, on `r.ok` read the created run from the response and `navigate('/runs/' + run.id)`.
- `document.title` = `<label> · Run control`.
- Styles: small additions in `public/styles.css` for the `<dl>` and row hover/cursor.

## Verification
- `./start.sh` with runner at :8000; in the browser (Playwright available in /opt/ms-playwright):
  click a row → URL `/runs/r-0011`, fields shown; reload the URL directly works; back button returns to list;
  `/runs/nope` shows not-found; submit New run → lands on new run's page.
