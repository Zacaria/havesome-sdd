# Implementation Plan: Export finished runs as CSV

**Branch**: `012-export-runs-csv` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/012-export-runs-csv/spec.md`

## Summary

Add an "Export" button next to "Compare" on the runs list. It points at a new endpoint `GET /runs.csv`, which reads the runs and the model catalogue from the runner, keeps the Done/Failed runs (newest first), and returns the 14 agreed columns as RFC 4180 CSV with `Content-Disposition: attachment; filename="runs.csv"`. The CSV is built by a pure shared module (`public/export.js`) so it can be unit-tested. The cost uses the Ticket 10 formula without rounding to the cent; the export rounds half up to 4 decimals. In the browser, a small script intercepts the click: it fetches the file and saves it as `runs.csv`, or shows an error banner when the runner is unreachable (so no error page is downloaded as the file). Without JS, the link still downloads the file.

## Technical Context

**Language/Version**: Node.js (ES modules), no build step
**Primary Dependencies**: none (node:http, node:test)
**Storage**: none (runner HTTP API is the source of truth)
**Testing**: `node --test tests/*.test.js`
**Target Platform**: Node server + modern browsers
**Project Type**: web app (server/ + public/ shared modules)
**Performance Goals**: export of a few hundred runs in well under 1 s
**Constraints**: header row byte-exact; no BOM; CRLF line ends
**Scale/Scope**: one endpoint, one shared module, one button

## Constitution Check

The constitution (`.specify/memory/constitution.md`) is the unfilled template, so there are no gates to check. Project conventions are followed: pure shared render modules in `public/`, the runner client in `server/runner.js`, tests in `tests/`. PASS (re-checked after design: PASS).

## Project Structure

### Documentation (this feature)

```text
specs/012-export-runs-csv/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/app-http.md
└── tasks.md
```

### Source Code (repository root)

```text
public/export.js        # NEW: EXPORT_COLUMNS, exportRow, toCsv, runsCsv (pure)
public/export-page.js   # NEW: browser: Export click → fetch → save as runs.csv / error banner
public/cost.js          # + runCostExact (unrounded); runCost uses it
public/style.css        # list toolbar (Compare + Export side by side)
server/runner.js        # + fetchExportCsv (runs + models → CSV text)
server/index.js         # + GET /runs.csv; Export button + #export-error on the list page
tests/export.test.js    # NEW: unit tests for the CSV
tests/server.test.js    # + /runs.csv and list-page button tests
README.md               # mention Export
```

**Structure Decision**: Keep the existing layout. The CSV logic is shared and pure, like `render.js` and `cost.js`.

## Complexity Tracking

None.
