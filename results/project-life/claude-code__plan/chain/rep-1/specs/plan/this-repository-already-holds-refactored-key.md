# Ticket 5 — Follow a run live (DRAFT, pending PO answers)

## Context
Users must refresh manually to see a run progress. The run page should show a phase timeline
(queued, build, session, verify) with start time and duration of each phase, follow the run
automatically until it is `done`/`failed`, and the runs list should stay current.

## Findings
- Static SPA: `public/app.js`, `public/index.html`, `public/styles.css`; `server.mjs` proxies `/api` → runner.
- Runner `GET /v1/runs/:id` already returns `phases: [{name, started_at, ended_at|null}]`,
  `status`, and `failure: {phase, reason}|null`. Phase names: `queued`, `build`, `session`, `verify`.
  Failed runs stop at the failing phase (later phases absent). No events/SSE endpoint → polling.
- Run page (`refreshRun`, app.js:302) already polls every `REFRESH_MS`=5s but never stops on terminal status.
- List (`refresh`, app.js:95) already polls every 5s while on the list view.
- Runner timestamps (2026-12-14T09:xx) are ahead of the browser clock (2026-12-13 18:54) → elapsed
  time of an in-progress phase can't be computed from `Date.now()` reliably.

## Proposed approach (to confirm)
1. `index.html`: add a "Timeline" section in `#run-details` (table: Phase | Started | Duration), `aria-live` polite.
2. `app.js`:
   - `PHASES = ['queued','build','session','verify']` + labels; `formatDuration(ms)` (exported, pure);
     `formatPhaseStart(iso)` (UTC, reuse style of `formatCreated`).
   - `renderTimeline(run)` called from `renderRun`; always 4 rows, unreached phases shown as pending,
     current phase marked in progress, failing phase marked failed.
   - `refreshRun`: stop scheduling when `status` is `done` or `failed`.
3. `styles.css`: row states (done / current / pending / failed).
4. List: keep 5s polling (already live) unless PO wants otherwise.

## Verification
- `node start.sh` against runner on :8000; open `/runs/r-0011` (live) and watch phases advance without reload;
  confirm polling stops after done (network tab / no further requests); check failed run `r-0009`/`r-0005`.
- Unit-check pure helpers (`formatDuration`) via `node -e` import.
