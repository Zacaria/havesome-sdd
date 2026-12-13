# Tasks: Export finished runs as CSV

**Input**: Design documents from `specs/012-export-runs-csv/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/app-http.md

**Tests**: Included. The project keeps a `node --test` suite for each ticket.

## Phase 1: Setup

No setup needed: the existing project already covers it.

## Phase 2: Foundational

- [X] T001 Add `runCostExact(tokens, price)` (unrounded, same null rules) and make `runCost` round it to the cent in public/cost.js (data-model.md ExportRow.cost_usd)

## Phase 3: User Story 1 - Download finished runs as a spreadsheet file (P1) 🎯 MVP

**Goal**: "Export" on the list downloads `runs.csv` with the Done/Failed runs.
**Independent Test**: `curl -si localhost:3000/runs.csv` and click Export (quickstart.md).

- [X] T002 [P] [US1] Write unit tests for header, r-0008 example row, failed run with empty tests, unknown values empty, RFC 4180 quoting, filter Done/Failed, newest-first order and empty list in tests/export.test.js
- [X] T003 [US1] Implement `EXPORT_COLUMNS`, `csvField`, `exportRow(run, models)` and `runsCsv(runs, models)` in public/export.js (data-model.md ExportRow.id, ExportRow.label, ExportRow.case, ExportRow.harness, ExportRow.approach, ExportRow.model, ExportRow.status, ExportRow.tests_passed, ExportRow.tests_total, ExportRow.input_tokens, ExportRow.output_tokens, ExportRow.cached_tokens, ExportRow.duration_s, ExportRow.cost_usd; data-model.md "Selection & order")
- [X] T004 [US1] Add `fetchExportCsv(runnerUrl)` (GET /v1/runs + /v1/models → `runsCsv`) in server/runner.js
- [X] T005 [US1] Add `GET /runs.csv` (200 text/csv + attachment filename runs.csv; 502 text/plain with the export error message) in server/index.js per contracts/app-http.md
- [X] T006 [US1] Add the Export link next to Compare in a list toolbar and the hidden `#export-error` banner to the list page in server/index.js, plus toolbar style in public/style.css
- [X] T007 [P] [US1] Implement click interception (fetch → blob → save as runs.csv; on failure show #export-error) in public/export-page.js and load it from the list page
- [X] T008 [US1] Add server tests for /runs.csv (headers, body, runner down → 502) and for the Export button on `/` in tests/server.test.js

## Phase 4: Polish

- [X] T009 [P] Document Export in README.md
- [X] T010 Run `npm test` and the quickstart.md checks against the live runner

## Dependencies

T001 → T003 → T004 → T005 → T008. T006 and T007 depend on T005's route. T002 can be written first (TDD).

## Parallel Example (US1)

T002 (tests/export.test.js) and T007 (public/export-page.js) can be done at the same time.

## Implementation Strategy

There is a single story, so the MVP is all of Phase 3, then Polish.
