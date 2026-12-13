# Ticket 10 — Show what runs cost in dollars (DRAFT, pending PO answers)

## Context
Run control shows quota (%) but no dollar figures. The runner doesn't return a dollar figure for a run. It does return token counts for each run in `run.result.cost` (`input_tokens`, `output_tokens`, `cached_tokens`), and per-model prices in `/v1/models` (`price.input_per_mtok`, `output_per_mtok`, `cached_input_per_mtok`). So the app has to work out the dollar cost itself.

## Approach (front-end only, `public/app.js`, `public/index.html`, `public/styles.css`)
1. **Pure helper** `runCost(run, model)` → dollars or NaN, next to `estimateCost` (app.js ~201):
   `(input*in + output*out + cached*cached_in) / 1e6`. NaN if the run has no result or the model/price is unknown.
2. **Weekly total** `weekSpend(runs, models, window)` → sum of `runCost` for runs whose `created_at` is inside the week. Runs with an unknown cost are left out of the sum.
3. **Catalog prices on the list**: `loadNames()` (app.js:24) already fetches `/v1/models`. Keep the full model objects, not just the names.
4. **List**: add a "Cost" column after Status in `index.html`'s `#runs` thead, plus `cell(formatMoney(...), 'cost')` in `render()` (app.js:113). Above the table, add a "Spent this week: $X.XX" line that is updated on each refresh.
5. **Run page**: add a "Cost" field to the run details next to Created, set in `renderRun()` (app.js:528).
6. Reuse `formatMoney`, `isNum`, `round2`, and `getJSON('/v1/quota')` (for `window.starts_at/resets_at`) if the week is the quota window.

## Verification
- `node -e` import of the exported helpers checked against hand-computed values (e.g. r-0011 Opus: 223861·15 + 30234·75 + 930528·1.5 per M = $7.02).
- `./start.sh` against the runner. Check the list column, the weekly total, the run page, and that runs without a result show "—".
