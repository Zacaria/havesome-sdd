# Research: Follow a run live

## R1 — Where the timeline is computed
- Decision: the server passes the runner's `phases` (name, started_at, ended_at) and `failure` (phase, reason) through in RunView; `public/render.js` turns them into the four timeline rows and HTML. Used by both the server render and `run-page.js`.
- Rationale: same pattern as tickets 1/4 (one render module, identical first render and refresh); pure function easy to unit-test.
- Alternatives: pre-formatting rows on the server (would duplicate state logic for the "in progress" check; rejected).

## R2 — Row state rules (spec FR-002..FR-005)
For each phase of `queued, build, session, verify` (label = status label):
- Run failed: failing phase = `failure.phase`, else the last phase reached. Before it → start + duration; it → start + "Failed"; after it → nothing.
- Otherwise: phase reached and ended → start + duration; reached, not ended → start + "in progress"; not reached → "Waiting" (on a done run every phase is reached; a missing one shows nothing).

## R3 — Formats
- Start: `HH:MM:SS` 24-hour UTC (`formatClock`). Unreadable/missing → empty.
- Duration (G5): whole seconds, floor of (ended − started). `< 60` → `Ns`; else `Mm SSs` (minutes unbounded, e.g. `75m 00s`). Negative/unreadable → empty.

## R4 — Polling
- Decision: `POLL_MS = 2000` in `app.js` and `run-page.js`. The run page stops (clearInterval) once a response has status `done`/`failed`, or doesn't start when the server-rendered `#run` carries `data-status` done/failed. 404 stops as before. Network errors keep polling (banner).
- `visibilitychange` refresh only while still following.
- Alternatives: SSE/streaming from server (more moving parts, runner itself has no push; rejected).
