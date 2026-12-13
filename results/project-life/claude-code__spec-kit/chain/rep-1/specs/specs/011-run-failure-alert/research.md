# Research: Alert when a run fails (Ticket 11)

## R1 — How the browser learns a run failed
- **Decision**: Each page polls the existing `GET /api/runs` every 2 s (same cadence as Ticket 5) and diffs statuses against the last known ones.
- **Rationale**: The list endpoint already returns every run's status; no new runner call, no server state, works on all pages.
- **Alternatives**: Server-sent events / server-side watcher (needs server state and a push channel — overkill, server has no persistence); polling `/api/runs/<id>` per active run (more calls, misses runs started elsewhere).

## R2 — Getting the failure reason
- **Decision**: `fetchRunRows` adds `failure_reason` (runner `failure.reason`, else null) to each RunRow; `/api/runs` passes it through.
- **Rationale**: The runner's `/v1/runs` already carries `failure`; one field, no extra request.

## R3 — "Fails while a page is open" (Clarification Q1) and baseline
- **Decision**: `localStorage` keeps `known` (run id → last status seen) and `alive_at` (last watcher tick, success or not). A tick with no stored state, or with `alive_at` older than 3 minutes (`STALE_MS`), re-baselines: records current statuses, raises nothing. Otherwise a run whose status is `failed` and whose known status is not `failed` (including a run not known yet — created and failed between ticks) raises one alert.
- **Rationale**: Navigation between pages leaves a gap of a second or two that must not lose a failure; a closed app (no tick for minutes) must not alert old failures on return. 3 min tolerates browsers throttling hidden tabs to one timer per minute.
- **Alternatives**: `sessionStorage` (per tab: a second tab would re-alert, dismiss not shared); in-memory only (loses failures during navigation and alerts after reload).

## R4 — Alerts persist until dismissed (R11.3), across pages and tabs
- **Decision**: Alerts are stored in `localStorage` (`alerts`, newest first) and rendered on every page load; "Dismiss" removes the alert from storage; "Open run" is a plain link and does not dismiss. Other tabs re-render on the `storage` event.
- **Rationale**: Clarifications Q4/Q5; dismissal shared by the whole browser.

## R5 — Runner unreachable
- **Decision**: A failed `/api/runs` fetch changes nothing except `alive_at`; no alert added or removed.
- **Rationale**: FR-010; an outage must not cause a re-baseline that would hide failures.

## R6 — Placement and accessibility
- **Decision**: `<div id="failure-alerts" class="failure-alerts" aria-live="assertive">` right after the header in the layout; fixed bottom-right, stacked newest on top. Each alert: `<div class="failure-alert" role="alert">` with text, `<a class="button" href="/runs/<id>">Open run</a>` and `<button type="button" class="button">Dismiss</button>`.
- **Rationale**: PO left placement to the team; a fixed corner works identically on every page and never shifts content. Native link/button give keyboard access.

## R7 — Text
- **Decision**: `<id> "<label>" failed: <reason>`; `<id> "<label>" failed.` with no reason (assumption in spec). Escaped with `escapeHtml`.
