# Design

## Context

- The app is a static, no-build browser client. The page logic is written as pure modules (`runs-view.js`, `run-view.js`, `new-run-view.js`) and tested with `node --test`. The `*.js` page scripts handle fetching and polling.
- The home page (`app.js`) polls `GET /v1/runs` every 2 s. It turns its catalogue into id → name maps, so model prices are thrown away at the moment. It does not call `GET /v1/quota`.
- The run page (`run.js`) also keeps id → name maps. It loads `/v1/models` and `/v1/quota` again only when the user retries.
- `new-run-view.js` already has `formatDollars` ("$" plus two decimals, with a float-safe `round2`). It imports `runs-view.js`, and `runs-view.js` imports nothing.
- The runner's clock runs fast and starts from a fixed history. In that history, r-0011 is still in session at first and finishes later. That explains why the PO's example reads $16.29, where today's full total is $23.31.

## Goals / Non-Goals

**Goals:**
- Compute and format costs in one pure module, shared by the list and the run page.
- Keep a failing quota call from hiding the run list.

**Non-Goals:**
- Totals per harness, and costs on the Compare page.
- Storing costs, or keeping historical prices. Costs always use the model's current catalogue price.

## Decisions

1. **New module `public/cost-view.js` with no imports.** It exports:
   - `runCost(run, price)` → a number, or `null` when the run has no result or the price is incomplete.
   - `formatCost(x)` → "$0.00", or `null`.
   - `weeklySpend(runs, prices, window)` → the unrounded sum, or `null` when the window is missing or invalid.

   It has its own copy of the two-decimal rounding, matching `formatDollars`. *Alternative:* import `formatDollars` from `new-run-view.js`. Rejected because `runs-view.js` would then import `cost-view.js` → `new-run-view.js` → `runs-view.js`, an import cycle. Callers turn `null` into `MISSING` ("—").
2. **Prices passed as an id → price map.** `app.js` and `run.js` add `prices: Map(modelId → model.price)` next to the existing name maps when they load the catalogue. `runRow` and `runFields` read `catalogue.prices`. *Alternative:* keep whole model objects in the `models` map. Rejected because every caller that expects names would have to change.
3. **Window bounds.** A run counts when `starts_at <= created_at < resets_at`, compared with `Date.parse`. The sum is rounded once, when it is formatted, so rounding each run first can't shift the total by a cent.
4. **Home page fetches the quota on every refresh.** It calls `/v1/quota` in parallel with `/v1/runs`, and a quota failure is caught and treated as `null`. The line is rendered into its own element, `#spent`, above the Compare button. That element sits outside `#runs`, so the "Cannot reach the runner" banner logic is unchanged. When the runner is unreachable altogether, the last line stays, just as the last list does.
5. **Table column.** "Cost" is inserted into `COLUMNS` after "Status", and the cell gets the class `cost` so it can be right-aligned with tabular numbers.

## Risks / Trade-offs

- [The current price is applied to old runs, so a price change rewrites history.] → This is what the PO asked for (R10.1). The README documents it.
- [A run on an unknown model is left out of the weekly total without notice.] → It is rare, because ids are never shown and unknown models already show "—". This is acceptable for now.
- [An extra `/v1/quota` request every 2 s.] → The call is cheap and goes to the local runner, at the same rate the New run page already uses.
