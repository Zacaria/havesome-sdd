# Tasks — Run Spending

## Phase 1 — Setup

- [X] T001 Confirm runner payloads and page entry points in server.mjs, public/runs.js, and public/run-detail.js against contracts/run-spending.md.

## Phase 2 — Foundation

- [X] T002 [P] Add model and quota-window GET proxies and register the browser module in server.mjs.
- [X] T003 [P] Implement cost calculation and USD formatting in public/run-spending.js using data-model.md definitions for Run.config, Run.status, Run.failure.phase, Run.phases, Run.result.cost, Usage.input_tokens, Usage.output_tokens, Usage.cached_tokens, Model.harness, Model.id, Model.price, and Spending.

## Phase 3 — Per-run cost (US1)

Check that the same run shows the same amount in both views.

- [X] T004 [P] [US1] Add the cost header and cells, and include cost in the refresh snapshot in public/index.html and public/runs.js.
- [X] T005 [P] [US1] Add and populate the detail cost field in public/run-detail.html and public/run-detail.js.

## Phase 4 — Weekly spending (US2)

Check that only eligible creation times contribute to the total.

- [X] T006 [US2] Implement aggregation using data-model.md definitions for Quota window.starts_at, Quota window.resets_at, Run.created_at, and Spending in public/run-spending.js.
- [X] T007 [US2] Display and refresh the weekly summary in public/index.html and public/runs.js.

## Final Phase — Verification

- [X] T008 Verify the live views and boundary cases from specs/010-run-spending/quickstart.md.

## Dependencies and Delivery

Confirm payloads, then implement the two foundation tasks independently. The list and detail work can proceed independently after foundation. Add the weekly total after the shared calculation and list integration. Verify both stories before delivery.
