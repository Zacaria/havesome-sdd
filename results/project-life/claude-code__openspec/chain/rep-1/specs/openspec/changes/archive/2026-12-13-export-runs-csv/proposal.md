# Proposal

## Why

People want to work on the benchmark numbers in a spreadsheet. Today the only way is to copy values from the run list or run pages by hand.

## What Changes

- An "Export" button above the run list downloads `runs.csv`.
- The file holds the finished runs (status `done` or `failed`), newest first, regardless of the "Select" checkboxes.
- Columns, in this order: `id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd`. It uses catalogue ids, not display names. It has no date or failure-reason column.
- Numbers are written raw, with no thousands separators. `cost_usd` has four decimals and uses the same formula as the list's Cost column. A failed run leaves `tests_passed` and `tests_total` empty. Values are quoted as in RFC 4180.

## Capabilities

### New Capabilities
- `run-export`: downloading the finished runs as a CSV file from the run list.

### Modified Capabilities
<!-- none: the run list keeps its columns and behaviour; the button is owned by run-export -->

## Impact

- `public/index.html`: new "Export" button next to "Compare".
- `public/export-view.js` (new): pure CSV logic (filter, order, row values, RFC 4180 quoting), shared with the tests.
- `public/app.js`: the button's click handler (fetches the runs, builds the file, triggers the download).
- `test/export-view.test.mjs` (new), `README.md`.
- No server or runner API changes.
