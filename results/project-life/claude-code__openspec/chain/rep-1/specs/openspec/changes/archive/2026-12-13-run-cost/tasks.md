# Tasks

## 1. Cost logic

- [x] 1.1 Create `public/cost-view.js` with `runCost`, `formatCost` and `weeklySpend` (design decisions 1 and 3). Verify that the new `test/cost-view.test.mjs` passes. It must cover the run-cost scenarios: r-0008 → "$7.24", r-0009 → "$0.05", zero tokens → "$0.00", no result or unknown price → null, $0.004 → "$0.00", the week sum → "$16.29" (with r-0011 in session and earlier runs excluded), an empty week → "$0.00", and no window → null.

## 2. Run list

- [x] 2.1 In `public/runs-view.js`, add "Cost" after "Status" in `COLUMNS`, a `cost` field in `runRow` (read from `catalogue.prices`, "—" when unknown) and a `td.cost` cell. Add a `spentLine(runs, prices, window)` helper that returns "Spent this week: …". Verify that `test/runs-view.test.mjs` is updated for the eight headers and the Cost cells ("$7.24", "$0.00", "—"), that it covers the spent line, and that it passes.
- [x] 2.2 In `public/index.html` and `public/app.js`, add the `#spent` line above the Compare button and a `prices` map in the catalogue, and fetch `/v1/quota` on each refresh with failures caught. Verify against the live runner that the home page shows the Cost column and "Spent this week: $X.XX". With the quota call failing, the list must still render and the line must read "—".
- [x] 2.3 Style `td.cost` (tabular numbers, no wrapping, left-aligned like its header and the other columns) and `#spent` in `public/style.css`. Verify that the served stylesheet carries both rules (no browser was available for a visual check).

## 3. Run page

- [x] 3.1 In `public/run-view.js`, add "Cost" after "Created" in `RUN_FIELDS` and in the field values, read from `catalogue.prices`. In `public/run.js`, add `prices` to the catalogue. Verify that `test/run-view.test.mjs` is updated (field order with Cost "—" on a running run, "$7.24" on r-0008) and passes, and that `/runs/r-0008` shows the Cost field live.

## 4. Docs and checks

- [x] 4.1 Update `README.md`: the list's Cost column and the "Spent this week" line (quota window, runs created inside it, current prices, cached tokens count), the run page's Cost field and the new `cost-view.js`. Verify by reading the README against the specs.
- [x] 4.2 Run `npm test` and `openspec validate run-cost --strict` and verify that both pass.

## Workflow follow-up

- Archive the change once it is implemented and verified, then check that the main specs `run-cost`, `run-list` and `run-detail` are updated.
