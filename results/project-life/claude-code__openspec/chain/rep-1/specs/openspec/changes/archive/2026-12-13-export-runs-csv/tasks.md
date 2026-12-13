## 1. CSV logic

- [x] 1.1 Create `public/export-view.js` with `EXPORT_COLUMNS`, `csvField` (RFC 4180 quoting; empty for null, undefined and non-finite numbers), `exportRows(runs, prices)` (done and failed only, `sortRuns` order, values per column, cost from `runCost` rounded to four decimals) and `runsCsv(runs, prices)` (header plus rows, CRLF after every line)
- [x] 1.2 Add `test/export-view.test.mjs`: header line, finished-only filter and order, done row values, failed row with empty tests and `0.0000` cost, unknown price giving an empty cost, quoting of commas, quotes and newlines, header-only output

## 2. Home page

- [x] 2.1 Add `<button type="button" id="export">Export</button>` next to Compare in `public/index.html`
- [x] 2.2 In `public/app.js`, on click: load the catalogue if needed, fetch `/v1/runs`, build `runsCsv`, download it as `runs.csv` through a Blob and a temporary link; on failure show "Cannot export: the runner is unreachable." in the banner

## 3. Docs and checks

- [x] 3.1 Document the Export button and the CSV format in `README.md`
- [x] 3.2 Run `npm test`, then check the download against the running app
