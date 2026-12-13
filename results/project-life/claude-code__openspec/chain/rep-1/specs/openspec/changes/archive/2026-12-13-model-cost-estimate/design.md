# Design

## Context

The New run page (`public/new-run.html`, `public/new-run.js`) already loads the full catalogue (`/v1/cases`, `/v1/models`, …) and keeps pure logic in `public/new-run-view.js`, which node tests import. The case and model objects already carry `typical_tokens`, `context_window`, `price` and `quota`, so no new request is needed.

## Goals / Non-Goals

**Goals:** show the selected model's context window and input/output prices, and the selected case + model estimate in dollars and quota points, always matching the current selection.

**Non-Goals:** current weekly usage, projected usage or quota warnings (later ticket); cached tokens; server changes.

## Decisions

- **Pure helpers in `new-run-view.js`** (tested in node):
  - `formatTokens(n)`: `≥ 1e6` → `M`, else `≥ 1e3` → `K`, else the plain number; at most one decimal, trailing `.0` dropped. Non-finite → `null`.
  - `formatDollars(x)`: `"$" + x.toFixed(2)` after rounding with `Math.round(x * 100) / 100` (avoids `toFixed` binary-rounding surprises such as 1.005).
  - `estimateRun(caseItem, model)` → `{ cost, quota }`, each a number or `null` when an input is missing or not a finite number.
  - `modelDetailsHtml(model)` and `estimateHtml(caseItem, model)` return the section bodies (escaped), using "unknown" for `null` values. Keeping the HTML builders pure lets tests check the exact wording.
- **Page**: two `<section>`s after the form, each with an `<h3>` ("Model", "Estimate") and a body element; `hidden` until the catalogue loads. `new-run.js` keeps the case list alongside `models`, and a single `updateInfo()` runs after loading and on `change` of case, harness (after `fillModels`) and model. If no model is selected, both sections are hidden.
- **Unknown vs hidden** (PO left it to us): a missing value shows "unknown" on its line, so the user sees that data is missing rather than a misleading `$0.00`.
- **Units**: quota is shown as `"<n.nn> %"` with a space, as the PO wrote it.

## Risks / Trade-offs

- `typical_tokens` is a mean; the real cost may differ. The PO asked for no qualifier beyond "Estimated".
- Rounding to two decimals can show `$0.00` / `0.00 %` for tiny runs; accepted by the PO.
