---
description: "Tasks for Start a run (Ticket 2)"
---

# Tasks: Start a run (Run control — Ticket 2)

**Input**: Design documents from `specs/002-start-run/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/
**Tests**: included (project convention: `node --test`, unit + server against stub runner).

## Phase 1: Setup

- [X] T001 Extend the stub runner in tests/server.test.js: serve `/v1/approaches`, add `status`/`harness` to stub models (incl. one deprecated), and handle `POST /v1/runs` (validate like the runner: 201 + push run, 400 `{error,message,field}`), recording received bodies

## Phase 2: Foundational

- [X] T002 Add `fetchCatalogue(runnerUrl)` (cases, harnesses, approaches, models) and `createRun(runnerUrl, request)` to server/runner.js; `createRun` throws `RunnerRefused {status, code, message, field}` on 4xx and `RunnerUnavailable` on network error / 5xx / bad JSON (contracts/runner-consumed.md; request shape per data-model.md NewRunRequest)
- [X] T003 [P] Create shared module public/new-run.js: `offeredModels(models, harness)` (active only, that harness, runner order — data-model.md Catalogue), `resolveSelection(catalogue, submitted)` (defaults per data-model.md Selection / R2.3), `renderNewRunForm({catalogue, selection, alert})` (markup per contracts/app-http.md; label input `required maxlength="60"` per data-model.md NewRunRequest.label; options by name, value id; alert `role="alert"`; embedded models JSON)

## Phase 3: User Story 1 — Start a run from a form (P1) 🎯 MVP

**Independent test**: list → New run → defaults → Start run → back on `/` with the new run first.

- [X] T004 [P] [US1] Unit tests in tests/new-run.test.js: defaults (first case/harness/approach, first active model of first harness), deprecated models never offered, harness filter, submitted values kept, names shown not ids, label escaping, maxlength
- [X] T005 [US1] Add "New run" link (`href="/runs/new"`) next to the "Runs" heading in server/index.js page()
- [X] T006 [US1] Add `GET /runs/new` in server/index.js: fetch catalogue, render page with form; on RunnerUnavailable render 502 page with alert and no form
- [X] T007 [US1] Add `POST /runs/new` in server/index.js: read urlencoded body (≤16 KB else 413), build NewRunRequest (data-model.md NewRunRequest.label/case/harness/approach/model), call createRun, on 201 answer 303 `Location: /`; allow POST only on this path (405 otherwise)
- [X] T008 [P] [US1] Browser script public/new-run-page.js: on harness change rebuild model options via `offeredModels` from embedded JSON (select first); on submit disable the "Start run" button (FR-009)
- [X] T009 [P] [US1] Form, button and link styles in public/style.css
- [X] T010 [US1] Server tests in tests/server.test.js: `/` has New run link; GET /runs/new defaults + no deprecated model; POST valid → 303 `/`, runner received exact body, new run first on `/`

## Phase 4: User Story 2 — Understand a refusal (P1)

**Independent test**: POST a mismatched or deprecated model → 422 form with runner message in `role="alert"`, values kept, no run created.

- [X] T011 [US2] In server/index.js POST handler: on RunnerRefused re-render form (422) with `resolveSelection(submitted)` and the runner's message verbatim as alert; on RunnerUnavailable re-render (502) with "Can't reach the runner. The run was not started." (catalogue unavailable → alert page without form)
- [X] T012 [US2] Server tests in tests/server.test.js: refusal shows runner message as is + kept label/values + runner run count unchanged; runner down on GET and POST shows unavailable alert

## Phase 5: Polish

- [X] T013 Update README.md (New run page) and run quickstart.md steps against /opt/runner fake runner
- [X] T014 Run `npm test`; all green

## Dependencies

T001 → T010, T012. T002, T003 → T005–T012. US2 (T011) builds on T007. T004/T008/T009 parallel once T003 exists.

## Parallel example (US1)

T004 (tests/new-run.test.js), T008 (public/new-run-page.js), T009 (public/style.css) together.

## Implementation strategy

MVP = Phases 1–3 (start a run). Then US2 (refusals), then polish.
