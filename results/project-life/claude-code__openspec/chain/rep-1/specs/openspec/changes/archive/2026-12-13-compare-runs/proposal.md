# Proposal

## Why

People often run the same case with two approaches and want to see how the runs differ. Today they have to open each run page and compare them in their head. They also have no way to share "these two runs, side by side" with someone else.

## What Changes

- The run list gets a checkbox on each row, labelled "Select <run id>", and a "Compare" button above the table. The button is enabled only when exactly two runs are selected. Selections stay checked when the list refreshes every 2 s.
- Clicking "Compare" opens `/compare?a=<id>&b=<id>`. `a` is the older run (smaller id) and `b` the newer one.
- A new Compare page at `/compare`. It has one column per run and a Difference column (b − a), with these rows in order: Label, Case, Harness, Approach, Model, Tests, Duration, Input tokens, Output tokens.
  - Tests reads "7/8" (passed/total). Duration is the session `duration_s`, in the run page's format ("4m 00s"). Tokens use thousands separators ("36,452").
  - Differences are signed: "+2", "-1m 32s", "-36,452", and "0" when equal. They appear only on the Tests, Duration and token rows, and are empty when either side is "—".
  - A run with no result shows "—" for its result values.
  - When the two runs target different cases, "Different cases: scores are not comparable." appears above the table. Comparing them is still allowed.
- The link is the only state, so the comparison can be shared by copying the URL.
- No change to the runner API. Everything comes from `GET /v1/runs/{id}` and the catalogue.

## Capabilities

### New Capabilities
- `run-compare`: the Compare page. Covers its address, rows, value and difference formats, the different-cases notice, and the missing, unknown and unreachable states.

### Modified Capabilities
- `run-list`: adds selecting two runs on the list and opening their comparison.

## Impact

- `public/runs-view.js` and `public/app.js` (selection checkboxes, Compare button, keeping selections across refreshes); `public/index.html`.
- New `public/compare.html`, `public/compare.js`, and `public/compare-view.js` (pure logic, shared with the tests).
- `server.mjs`: serve `/compare` (with or without a query string) as the Compare page.
- New tests in `test/compare-view.test.mjs`; additions to `test/runs-view.test.mjs` and `test/server.test.mjs`.
- `README.md` layout section.
