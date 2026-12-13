---
description: "Tasks for Know what a model costs before I start (Ticket 3)"
---

# Tasks: Know what a model costs before I start (Run control — Ticket 3)

**Input**: Design documents from `specs/003-model-cost-estimate/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/app-http.md
**Tests**: included (project convention: `node --test`; PO formats are exact).

## Phase 1: Setup

- [X] T001 Extend the in-process stub runner catalogue with `context_window`, `price`, `quota` on models (data-model.md Model.context_window, Model.price, Model.quota) and `typical_tokens` on cases (data-model.md Case.typical_tokens) in /app/tests/server.test.js

## Phase 2: Foundational

- [X] T002 Implement number formatters in /app/public/estimate.js: `formatContextWindow` (K/M, comma thousands; data-model.md Model.context_window), `formatPrice` ("$X.XX / M tokens"; data-model.md Model.price), `formatUsd` ("$X.XX"), `formatPct` ("X.XX %"), shared half-up rounding (research.md Rounding); missing → "—"
- [X] T003 [P] Unit tests for the formatters with PO examples ("200K tokens", "1M tokens", "$15.00 / M tokens", "$0.39", "0.15 %", 0.215 → "$0.22", missing → "—") in /app/tests/estimate.test.js

## Phase 3: User Story 1 — See the chosen model's facts (P1)

**Independent test**: New run page shows the Model section for the selected model and updates on change.

- [X] T004 [US1] Implement `renderModelInfo(model)` (section `#model-info`, heading "Model", dl per contracts/app-http.md; placeholder when no model) in /app/public/estimate.js
- [X] T005 [US1] Render a `.run-info` wrapper after the form with the Model section, and replace `#models-data` with `#catalogue-data` (active models incl. context_window/price/quota, cases incl. typical_tokens) in /app/public/new-run.js
- [X] T006 [US1] On model and harness change, re-render `#model-info` from `#catalogue-data` in /app/public/new-run-page.js
- [X] T007 [P] [US1] Render tests (Sonnet/Opus facts, no-model placeholder, catalogue JSON) in /app/tests/new-run.test.js

## Phase 4: User Story 2 — Estimate the run's cost (P1)

**Independent test**: Bill splitter × Claude Sonnet shows "$0.39" and "0.15 %"; updates on case/model change.

- [X] T008 [US2] Implement `estimateRun(caseItem, model)` (data-model.md RunEstimate.usd, RunEstimate.quotaPct; null on missing input) and `renderEstimate(caseItem, model)` (section `#estimate`, heading "Estimate", hint text) in /app/public/estimate.js
- [X] T009 [US2] Add the Estimate section next to the Model section in /app/public/new-run.js
- [X] T010 [US2] Re-render `#estimate` on case, harness and model change in /app/public/new-run-page.js
- [X] T011 [P] [US2] Unit tests for `estimateRun` (Sonnet $0.39 / 0.15 %, Opus $1.95 / 0.44 %, missing data) in /app/tests/estimate.test.js and render/server tests (GET /runs/new and refused POST show both sections) in /app/tests/new-run.test.js, /app/tests/server.test.js

## Phase 5: Polish

- [X] T012 [P] Style `.run-info` (two sections side by side, stacking on narrow screens) in /app/public/style.css
- [X] T013 [P] Update README (New run page shows model facts and estimate) in /app/README.md
- [X] T014 Run `npm test` and the quickstart against the fake runner (/app/specs/003-model-cost-estimate/quickstart.md)

## Dependencies

T001 → T002 → (US1: T004 → T005 → T006) → (US2: T008 → T009 → T010) → Polish. Tests marked [P] can be written alongside their implementation tasks. US2 depends on the shared module and the `#catalogue-data` element from US1.

## Parallel examples

- T003 with T004; T007 with T008; T012 with T013.

## Implementation strategy

MVP = Phases 1–3 (model facts). Then US2 (estimate), then polish.
