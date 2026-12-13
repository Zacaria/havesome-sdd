# Ticket 12 — Export finished runs as CSV

## Context
The user wants to work on run results in a spreadsheet. We add an "Export" button above the run list that downloads `runs.csv`, with one row per finished run (status `done` or `failed`, R12.1). The PO fixed the format:

- Header, exactly: `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`
- Values are ids, not display names. Numbers are raw, with no thousands separators.
- `cost_usd` is a plain number with 4 decimals.
- Failed runs leave `tests_passed` and `tests_total` empty.
- A field that contains a comma or a quote is quoted per RFC 4180.
- Comma delimiter. There is no timestamp column.
- The file includes every finished run the runner returns, whatever is ticked.

## Data sources (already in `public/app.js`)
- `run.id`, `run.label`, `run.status`, and `run.config.{case,harness,approach,model}`
- `run.result.tests.{passed,total}`, also used by `testsText` (~l.745)
- `run.result.cost.{input_tokens,output_tokens,cached_tokens,duration_s}`, also used by `runCost` and `compareRows` (~l.764)
- Cost: reuse `runCost(run, modelsById[cfg.model])` (l.226), with `isNum` to check for a number
- `listed` (l.66) holds the runs from the last `/v1/runs` refresh. It refreshes every 2 s.

## Changes

### `public/index.html`
Add `<button type="button" id="export-button" disabled>Export</button>` in `.heading-actions`, before "Compare".

### `public/app.js` (in the list section)
- `export const CSV_HEADER = [...]` holds the 14 column names in the order above.
- `export function csvField(v)`:
  - `null`, `undefined` and NaN become `''`.
  - Any other value goes through `String(v)`.
  - If the result contains `,`, `"`, CR or LF, wrap it in quotes and double the inner quotes.
  - Quoting newlines too follows RFC 4180, and a label could contain one.
- `export function isFinished(run)` returns true when `run.status` is `done` or `failed`.
- `export function csvRow(run, model)` maps one run to the 14 fields:
  - Each numeric field is written with `String(n)` only if `isNum`. Otherwise it is empty.
  - `tests_*` are empty when the status is `failed`, even if the runner sent values.
  - `cost_usd` is `runCost(...).toFixed(4)` if it is a number, otherwise empty.
- `export function runsCsv(runs, models)`:
  - Keep runs where `isFinished` is true, in the order the runner returns them.
  - Output the header line plus one line per run, joined with `\r\n` and ending with a final `\r\n` (RFC 4180 style).
  - Retried runs stay in: each attempt is a real finished run that cost money, and spreadsheet users can filter them out.
- `downloadCsv(text)`:
  - Build a Blob with type `text/csv;charset=utf-8`, plain UTF-8 with no BOM.
  - Create an object URL, click a temporary `<a download="runs.csv">`, then revoke the URL.
- Wiring:
  - The click handler on `#export-button` calls `downloadCsv(runsCsv(listed, modelsById))`.
  - In `render()`, set the button's `disabled = !runs.some(isFinished)`, so it is disabled when there is nothing to export.

### `public/styles.css`
Probably no change: the button inherits the existing heading-actions button styling. Only adjust spacing if it looks off.

## Verification
- `node --input-type=module` with a quick script that imports `public/app.js` helpers isn't feasible, because the module touches the DOM at load. Instead:
  - Run the app with `./start.sh` (or `node server.mjs` with a runner at `RUNNER_URL`) and open `/`.
  - Check that the button is disabled when only queued or in-progress runs exist.
  - Click Export and check that `runs.csv` downloads and opens in a spreadsheet. Check the exact header, that only done/failed rows appear, that ids are used, that failed rows have empty test columns, and that cost has 4 decimals with no `$`.
  - Check that a label containing `,` or `"` comes out correctly quoted.
- Use the `run` skill or a headless browser to confirm the download, if one is available.
