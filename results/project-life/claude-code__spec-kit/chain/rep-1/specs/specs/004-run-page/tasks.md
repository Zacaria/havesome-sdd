# Tasks: A page per run (Run control — Ticket 4)

**Input**: Design documents from `specs/004-run-page/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: included (project convention: `node --test`, exact PO wording checked).

## Phase 1: Setup

None — existing project, no new dependencies.

## Phase 2: Foundational

- [X] T001 Add `fetchRunView(runnerUrl, id)` in server/runner.js: `GET /v1/runs/{encoded id}` (404 → `null`) plus case/harness/approach/model catalogues, returning data-model.md RunView (`RunView.case`/`harness`/`approach`/`model` names with id fallback, `RunView.created`, `RunView.status_label`); other failures → `RunnerUnavailable`
- [X] T002 Add `runPath(id)`, `RUN_FIELDS` and `renderRunDetails(view)` in public/render.js (data-model.md "Display order (RUN_FIELDS)": captions Run, Case, Harness, Approach, Model, Status, Created; escaped values; status badge; `<time>`)

## Phase 3: User Story 1 — Open a run's page from the list (P1) 🎯 MVP

**Goal**: `/runs/<id>` shows the run; list id/label link to it.
**Independent test**: click a label in the list → page with label heading and the seven captions.

- [X] T003 [US1] Make the id and label cells links to `runPath(id)` in `renderRow`, public/render.js (other cells unchanged)
- [X] T004 [US1] Add `GET /runs/<id>` (200 page / 404 "Run not found" with "Runs" link / runner-down banner) and `GET /api/runs/<id>` (200/404/502) in server/index.js per contracts/app-http.md
- [X] T005 [P] [US1] Create public/run-page.js: poll `/api/runs/<id>` every 3 s and on visibility, update document title, heading and details, show/hide banner, switch to "Run not found" on 404
- [X] T006 [P] [US1] Style `.run-details` and table links in public/style.css
- [X] T007 [US1] Tests in tests/render.test.js (links only on id/label; details captions/order/escaping) and tests/server.test.js (stub runner `GET /v1/runs/{id}`; page, not found, runner down, API route)

## Phase 4: User Story 2 — Land on the new run's page (P1)

**Goal**: start → `/runs/<new id>`.
**Independent test**: POST valid form → 303 Location `/runs/<new id>`.

- [X] T008 [US2] Redirect `POST /runs/new` success to `runPath(created.id)` (fallback `/`) in server/index.js
- [X] T009 [US2] Update the redirect assertion in tests/server.test.js and follow it to check the new run's page shows status Queued

## Phase 5: Polish

- [X] T010 [P] Update README.md pages line with `/runs/<id>`
- [X] T011 Run `npm test` and the quickstart.md scenarios against the fake runner

## Dependencies

T001, T002 → US1 (T003–T007) → US2 (T008–T009; reuses the page from US1) → Polish. T005 and T006 can run in parallel with T004.

## Implementation Strategy

MVP = US1 (the run page and list links); then US2 (one-line redirect change); then polish.
