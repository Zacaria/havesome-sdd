# Implementation Plan: Alert when a run fails (Ticket 11)

**Branch**: `011-run-failure-alert` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/011-run-failure-alert/spec.md`

## Summary

Every page gets a failure-alert area (fixed bottom-right stack, newest on top) and a small watcher script. The watcher polls `/api/runs` every 2 s, compares each run's status with the last statuses it knew (kept in the browser's `localStorage`, shared by all pages/tabs), and adds one alert per run that turns `failed` — text `r-0012 "Mini plan" failed: <reason>` (R11.1) with an "Open run" link and a "Dismiss" button. Alerts stay in `localStorage` until dismissed (R11.3), so they follow the user across pages and reloads. The runner client adds `failure_reason` to each list row so no extra runner call is needed. Pure logic lives in a new shared module `public/failure-alerts.js` (unit-tested in Node); DOM wiring in `public/failure-alerts-page.js`.

## Technical Context

**Language/Version**: JavaScript (ES modules), Node 24
**Primary Dependencies**: none (node:http, fetch, node:test)
**Storage**: browser `localStorage` (key `runControl.failureAlerts`), like Ticket 9's limits; nothing server-side
**Testing**: `npm test` (node --test), stub runner in `tests/server.test.js`
**Target Platform**: Node server + evergreen browsers
**Project Type**: web app (server-rendered pages + shared modules)
**Performance Goals**: alert within 5 s of the runner reporting the failure (2 s poll)
**Constraints**: no dependencies; works on every page incl. error pages; no alert while the runner is unreachable
**Scale/Scope**: tens–hundreds of runs; a handful of alerts at a time

## Constitution Check

`.specify/memory/constitution.md` is the unfilled template: no ratified principles, so no gates. Project conventions followed: shared modules in `public/`, HTML escaped via `escapeHtml`, browser state like Ticket 9, README updated, tests for every new behaviour.

Post-design re-check: still no violations.

## Project Structure

### Documentation (this feature)

```text
specs/011-run-failure-alert/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── app-http.md
└── tasks.md
```

### Source Code (repository root)

```text
public/
├── failure-alerts.js       # NEW: alertText, renderFailureAlerts, nextWatchState, dismissAlert, load/save (pure + storage)
├── failure-alerts-page.js  # NEW: on every page — render stored alerts, poll /api/runs, Dismiss, cross-tab sync
├── style.css               # .failure-alerts stack
server/
├── runner.js               # RunRow.failure_reason
├── index.js                # layout(): #failure-alerts container + watcher script on every page
tests/
├── failure-alerts.test.js  # NEW
├── server.test.js          # extended (failure_reason, layout on every page)
README.md
```

**Structure Decision**: same single-project layout as Tickets 1–10.

## Complexity Tracking

None.
