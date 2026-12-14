# Implementation Plan: Export the Results

**Feature** | 012-export-results  
**Date** | 2026-12-14  
**Spec** | [Export the Results](spec.md)

## Summary

Add Export to the runs list and download `runs.csv` from the last successful list refresh. Export the entire set of Done and Failed rows in list order using the existing calculated cost.

## Technical Context

- Plain JavaScript modules, HTML, and the existing Node.js HTTP server.
- Run results come from the existing list response. No persistence or runner API changes.
- Use Chromium with a controlled run fixture to inspect the downloaded bytes.

## Constitution Check

The repository constitution is an unfilled template. The design uses existing project conventions and introduces no dependencies.

## Files

- `public/index.html` adds the Export button and its feedback.
- `public/runs.js` maintains the current exportable rows and triggers the browser download.
- `public/run-export.js` serializes the run rows to CSV.
- `server.mjs` serves the new browser module.

## Design

See [research](research.md), [data model](data-model.md), [download contract](contracts/runs-csv.md), and [verification](quickstart.md).
