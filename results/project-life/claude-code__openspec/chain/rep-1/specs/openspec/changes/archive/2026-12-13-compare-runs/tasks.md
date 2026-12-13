# Tasks

## 1. Selecting runs on the list

- [x] 1.1 In `public/runs-view.js`, add a checkbox labelled "Select <id>" in the Run cell (`checked` when its id is in the selected set passed to `renderRunsTable`). Add `compareHref(ids)` (exactly two ids, smaller id as `a`, numeric ordering, URL-encoded; `null` otherwise). Verify with new tests in `test/runs-view.test.mjs`: the checkbox's label and checked state, that there are still exactly seven columns, and that `compareHref` orders r-0009 before r-0010 and returns null for 0, 1 or 3 ids.
- [x] 1.2 In `public/index.html`, add a "Compare" button above the table. In `public/app.js`, keep the selected ids across refreshes, drop ids no longer listed, enable the button only with exactly two selected, and on click go to `compareHref`. Verify with `npm test` and by checking two runs on the live list.

## 2. Compare page

- [x] 2.1 Export `formatSeconds` from `public/run-view.js` and have `formatDuration` use it. Verify that the existing run-view duration tests still pass.
- [x] 2.2 Create `public/compare-view.js` with `parseCompareQuery`, `formatCount`, `signed`, `compareRows`, `renderCompare` (including the different-cases notice), and the "Pick two runs to compare." and "Run <id> not found" renderers. Verify with `test/compare-view.test.mjs`, covering every scenario in `specs/run-compare/spec.md`: rows and order, names rather than ids, escaped labels, "7/8", "4m 00s", "61,234", "-4", "-1m 32s", "-36,452", "-404", "+45s", "0", "—" with an empty difference, failed runs with null tests, and the notice shown and not shown.
- [x] 2.3 Create `public/compare.html` and `public/compare.js`: load the catalogue and both runs, handle 404 as not found, show the unreachable banner and retry every 2 s until the comparison loads, and set the document title. Verify by opening a Compare link from the list against the fake runner.
- [x] 2.4 In `server.mjs`, serve `/compare` and `/compare/` (with any query string) as `compare.html`. Verify with a test in `test/server.test.mjs` that `/compare?a=r-0001&b=r-0002` returns the Compare page HTML.

## 3. Docs and integration

- [x] 3.1 Update `README.md` (layout section: the selection checkboxes and Compare button on the list, the Compare page and its files). Verify that the README names every new file.
- [x] 3.2 Run the end-to-end check against the fake runner: select two runs from different cases, click Compare, and confirm the URL, the notice, the values and the differences. Then open the same URL in a fresh tab and confirm it shows the same comparison. Confirm that `npm test` passes.

## Workflow follow-up

- Archive the change once it has been implemented and verified.
