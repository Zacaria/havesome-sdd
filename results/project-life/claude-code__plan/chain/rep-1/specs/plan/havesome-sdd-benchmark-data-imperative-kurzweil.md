# Ticket 1 — See all runs (draft, pending PO answers)

## Context
Run control is a new web app in `/app` (repo holds only an empty scaffold commit). Ticket 1: the home page lists every run from the runner (`GET http://localhost:8000/v1/runs`, already newest first) showing id, label, case, harness, model and where it stands. No internet when used → no npm deps; Node 24 is available.

## Approach (draft)
- `/app/server.mjs`: zero-dependency Node HTTP server on port 3000. Serves static files from `/app/public` and proxies `/api/*` → runner (`RUNNER_URL`, default `http://localhost:8000`) so the browser has one origin and the runner URL is configurable.
- `/app/start.sh`: `exec node /app/server.mjs` (port from `PORT`, default 3000).
- `/app/public/index.html` + `app.js` + `styles.css`: fetches `/api/v1/runs` plus catalogue (`/v1/cases`, `/v1/harnesses`, `/v1/models`) to show readable names; renders a table: id, label, case, harness, model, status badge (+ detail per PO answer). States: loading, empty, runner unreachable (with retry).
- Keep order from the API (newest first); don't re-sort unless PO asks.

## Open questions → PO (see chat)

## Verification
- `./start.sh`, then `curl localhost:3000/` and `/api/v1/runs`; open page, compare against runner seed (11 runs, r-0011 first).
- Stop runner → page shows error state; `POST /_admin/reset` / `advance` → reload reflects new statuses.
