# Design

## Context

The home page (`public/index.html` and `public/app.js`) polls `GET /v1/runs` every 2 s and renders the list through the pure module `public/runs-view.js`. Costs come from `runCost(run, price)` in `public/cost-view.js`, and prices come from the catalogue (`GET /v1/models`), which `app.js` already loads and keeps as `catalogue.prices`. Pure modules are tested under `node --test` in `test/`.

## Goals / Non-Goals

**Goals:** a one-click CSV of the finished runs, in the exact column set the PO gave, that opens cleanly in a spreadsheet.

**Non-Goals:** filtering, picking columns, dates, failure reasons, server-side generation, and protection against spreadsheet formula injection. Values are exported raw, as the PO asked.

## Decisions

- **New pure module `public/export-view.js`.** It exports `EXPORT_COLUMNS`, `csvField(value)`, `exportRows(runs, prices)` and `runsCsv(runs, prices)`. It reuses `sortRuns` from `runs-view.js` and `runCost` from `cost-view.js`, so the order and cost formula stay identical to the list. Keeping it pure lets it be tested in Node without a DOM.
- **Generated in the browser.** No server endpoint: the server is only a static server and proxy. On click, `app.js` fetches `/v1/runs` fresh, so the file doesn't depend on the last poll, and loads the catalogue first if it isn't loaded yet. It then builds a `Blob` (`text/csv;charset=utf-8`) and clicks a temporary `<a download="runs.csv">`.
- **Cost with four decimals.** `runCost(...)` is rounded float-safely (`toPrecision(12)` and then `toFixed(4)`), the same way `cost-view.js` rounds cents. An unknown cost (`null`) gives an empty cell.
- **Empty for missing.** `null` or `undefined` values, and non-finite numbers, give an empty cell. Ids and labels are written as strings.
- **Encoding (left to my judgement).** Comma separator and CRLF line endings, as in RFC 4180, which the PO referenced. Each line ends with CRLF, including the last one. There is no BOM, so the first header cell stays exactly `id` for tools that parse the file. The trade-off is that older Excel may show accented labels wrongly when it opens the file directly. Fields are quoted only when needed (comma, `"`, CR or LF).
- **Button state and errors (left to my judgement).** The button is always enabled, and an empty export gives a header-only file, which is predictable and needs no state tracking. If the fetch fails, nothing is downloaded and the existing banner shows "Cannot export: the runner is unreachable." The next successful poll clears it.

## Risks / Trade-offs

- Cost uses *current* catalogue prices, the same as the list. A later price change alters past exports. This is accepted for consistency with the list.
- Labels that start with `=`, `+`, `-` or `@` could be read as formulas by some spreadsheets. They are not changed, because the PO asked for raw values.
