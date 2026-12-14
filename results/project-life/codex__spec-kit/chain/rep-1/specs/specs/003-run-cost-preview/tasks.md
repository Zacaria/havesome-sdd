# Tasks: Run cost preview

## Phase 1 — Setup

Existing application and catalog proxy provide all prerequisites.

## Phase 2 — Foundation

- [X] T001 Confirm payload fields and existing model selection lifecycle in server.mjs and public/new-run.js.

## Phase 3 — Show model details (P1)

**Independent check** — Select a model with no case and inspect its context window and all three per-million-token prices.

- [X] T002 [US1] Add a hidden model details group with labeled values in public/new-run.html.
- [X] T003 [US1] Render selected model metadata and handle missing values and harness resets in public/new-run.js.

## Phase 4 — Estimate run cost and quota (P1)

**Independent check** — Select Bill splitter and Claude Opus and verify $1.95 and 0.44% appear before submitting.

- [X] T004 [US2] Add a hidden estimate group in public/new-run.html.
- [X] T005 [US2] Calculate and render both estimates from the current selections, with two decimals and per-value fallback, in public/new-run.js.

## Phase 5 — Styling and verification

- [X] T006 Style the preview and ensure it fits the existing mobile form in public/styles.css.
- [X] T007 Run the scenarios in specs/003-run-cost-preview/quickstart.md and verify the existing form submission path with a controlled response.

## Dependencies

Confirm the catalog contract before implementing either story. The estimate uses the model selection lifecycle shared with the details. Styling can proceed once the markup exists. Verify after integration.
