# Tasks: See all runs (Run control — Ticket 1)

**Input**: Design documents from `specs/001-runs-list/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: included for the pure logic (labels, date format, escaping) and the `/api/runs` + `/` routes against a stub runner, because the PO rules G2/G3/G4 are exact.

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Create `package.json` (`"type": "module"`, `"test": "node --test tests/"`, no dependencies) and directories `server/`, `public/`, `tests/` in /app
- [X] T002 [P] Create `start.sh` (executable; `cd` to its own dir, `exec node server/index.js`; PORT default 3000, RUNNER_URL default http://localhost:8000) in /app/start.sh
- [X] T003 [P] Add `.gitignore` (node_modules, *.log) in /app/.gitignore

## Phase 2: Foundational

- [X] T004 Implement shared render module: `STATUS_LABELS` (G2) + `statusLabel()` for data-model.md `Run.status`, `formatCreated()` (G4, UTC) for data-model.md `Run.created_at`, `escapeHtml()` for data-model.md `Run.label`, `renderRunsTable(rows)` and `renderEmpty()` per contracts/app-http.md, in /app/public/render.js
- [X] T005 Implement runner client: `fetchRunRows(runnerUrl)` fetching runs, cases, harnesses, models in parallel, mapping ids to names with id fallback (G3; data-model.md `Run.config.case`/`.harness`/`.model`), sorting by data-model.md `Run.created_at` desc, returning RunRow[]; throws `RunnerUnavailable` on network error / non-2xx, in /app/server/runner.js

## Phase 3: User Story 1 — See every run at a glance (P1) 🎯 MVP

**Goal**: `/` lists every run newest first with id, label, case, harness, model, created, status; refreshes live; handles runner down.
**Independent Test**: quickstart.md steps 3–5.

### Tests

- [X] T006 [P] [US1] Unit tests for statusLabel, formatCreated (`2026-12-14T08:50:00Z`→`Dec 14, 08:50`, `2026-12-09T09:00:00Z`→`Dec 9, 09:00`, late-evening UTC stays same day), escapeHtml, renderRunsTable column order/rows in /app/tests/render.test.js
- [X] T007 [P] [US1] Integration tests starting a stub runner + the app on random ports: `/api/runs` shape and names, `/` HTML contains rows in order, empty state, 502 + banner when runner down, static files served, in /app/tests/server.test.js

### Implementation

- [X] T008 [US1] Implement HTTP server: `GET /` (server-rendered page with table or empty state or banner), `GET /api/runs` (200/502 per contracts/app-http.md), `GET /static/*` from public/ with content types and no path traversal, export `createServer({runnerUrl})` for tests, in /app/server/index.js
- [X] T009 [US1] Implement browser refresh: poll `/api/runs` every 3 s (no overlap), re-render table via render.js, show/hide `role="alert"` banner, keep last rows on error, in /app/public/app.js
- [X] T010 [P] [US1] Plain, readable styles: table, status badges per status (text always present), banner, long-label wrapping; no external fonts, in /app/public/style.css

## Phase 4: Polish

- [X] T011 Run `npm test` and the quickstart.md validation against the real runner (incl. a Playwright check of live refresh from /opt/e2e) and fix issues
- [X] T012 [P] Add a short README with how to start/test in /app/README.md

## Dependencies

T001 → T004, T005 → T006/T007 (can be written first) → T008 → T009 → T011. T002, T003, T010, T012 independent.

## Parallel examples

- T002, T003 together; T006, T007, T010 together.

## Implementation Strategy

Single story = MVP: finish Phase 3, validate with quickstart, done.
