# Proposal

## Why

People pick a model on the New run page without seeing what it offers or what the run will cost. Ticket 3 makes the cost visible before a run starts: the chosen model's context window and prices, and an estimate of the run's cost in dollars and in weekly subscription quota.

## What Changes

- Under the New run form, two sections are added:
  - **Model**: "Context window: 200K tokens", "Input: $15.00 / M tokens", "Output: $75.00 / M tokens" for the selected model. The cached-input price is not shown.
  - **Estimate**: "Estimated cost: $1.95" and "Estimated quota: 0.44 %" for the selected case and model.
- The estimate uses the case's `typical_tokens`: cost = (input × input price + output × output price) / 1,000,000; quota = (input + output) / 1,000,000 × `quota.pct_per_mtok`. Cached tokens are left out.
- Because the form selects the first case, harness, approach and model by default, both sections show as soon as the catalogue is loaded. They update whenever the case, harness or model changes.
- Missing data (no price, no quota rate, no context window, no typical tokens) shows "unknown" on the affected line rather than a wrong number.

## Capabilities

### New Capabilities
- `run-estimate`: Model details (context window, input and output prices) and the run's estimated cost and quota share shown on the New run page.

### Modified Capabilities
<!-- none: the run-start form, defaults and submission are unchanged -->

## Impact

- `public/new-run-view.js`: pure formatting and estimate helpers (shared with tests).
- `public/new-run.html`, `public/new-run.js`, `public/style.css`: the two sections and their updates.
- `test/new-run-view.test.mjs`: tests for the new helpers.
- Uses data already fetched: `GET /v1/cases` (`typical_tokens`) and `GET /v1/models` (`context_window`, `price`, `quota`). No new runner routes, no server change.
- Out of scope: current weekly usage (`GET /v1/quota`), usage after the run, warnings or blocking when the quota would be exceeded, cached-token estimates.
