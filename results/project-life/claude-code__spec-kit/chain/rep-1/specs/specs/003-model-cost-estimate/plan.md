# Implementation Plan: Know what a model costs before I start (Run control — Ticket 3)

**Branch**: `003-model-cost-estimate` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/003-model-cost-estimate/spec.md`

## Summary

Under the New run form, add a "Model" section (context window, input/output/cached-input prices of the selected model) and an "Estimate" section (cost in dollars and weekly-quota percentage for the selected case × model). All data already comes from the catalogue the page loads (`/v1/models`, `/v1/cases`); no new runner route. Formatting and the estimate formula live in a pure shared module (`public/estimate.js`) used both by the server render (no-JS) and by the browser script, which re-renders both sections on case/harness/model change.

## Technical Context

**Language/Version**: JavaScript (ES modules), Node.js 24; plain browser JS
**Primary Dependencies**: none (Node built-ins); offline
**Storage**: N/A (runner is the source of truth)
**Testing**: `node --test` — unit tests for formatters and estimate (PO examples), render tests for the two sections, server test against the stub runner (catalogue extended with prices/typical tokens)
**Target Platform**: Linux, modern browser
**Project Type**: web app (small server + static client)
**Performance Goals**: sections update synchronously on change (< 100 ms)
**Constraints**: offline, no framework/build step; must render without JS
**Scale/Scope**: one shared module, two new page sections, client update handler

## Constitution Check

The constitution file is an unfilled template: no ratified principles, so no gates. Following the conventions of tickets 1–2 (no dependencies, shared render modules, tests for exact PO rules). PASS (pre- and post-design).

## Project Structure

### Documentation (this feature)

```text
specs/003-model-cost-estimate/
├── plan.md, research.md, data-model.md, quickstart.md
├── contracts/app-http.md      # New run page additions
└── checklists/requirements.md
```

### Source Code (repository root)

```text
public/estimate.js        # NEW: formatContextWindow, formatPrice, formatUsd, formatPct, estimateRun, renderModelInfo, renderEstimate
public/new-run.js         # renderNewRunForm: adds the two sections + richer embedded data (models with price/quota/context, cases)
public/new-run-page.js    # updates sections on case/harness/model change
public/style.css          # layout for the sections
tests/estimate.test.js    # NEW
tests/new-run.test.js, tests/server.test.js  # extended
```

**Structure Decision**: keep the existing single-project layout; one new shared module.

## Complexity Tracking

None.
