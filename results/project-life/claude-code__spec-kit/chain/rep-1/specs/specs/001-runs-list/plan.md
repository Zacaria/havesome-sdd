# Implementation Plan: See all runs (Run control — Ticket 1)

**Branch**: `001-runs-list` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-runs-list/spec.md`

## Summary

Run control's home page (`/`) lists every run from the runner, newest first, with id, label, case name, harness name, model name, created time (`Dec 14, 08:50`, UTC) and a status label (Queued / Building / In session / Verifying / Done / Failed). A small dependency-free Node.js server on port 3000 renders the page server-side (so the list is there on first paint, without JS) and exposes a same-origin JSON endpoint; a tiny browser script re-fetches it every 3 s and re-renders the table with the same shared render module. Runner failures show a "runner unavailable" banner, keep the last list, and retry.

## Technical Context

**Language/Version**: JavaScript (ES modules), Node.js 24 (already installed), plain browser JS
**Primary Dependencies**: none (Node built-ins `node:http`, global `fetch`); no npm install needed — the app must run offline
**Storage**: N/A (runner is the source of truth)
**Testing**: `node --test` (built-in) for unit + server integration tests against a stub runner; manual/Playwright check (Playwright available in `/opt/e2e`) against the real fake runner
**Target Platform**: Linux, any modern browser
**Project Type**: web app (small server + static client in one project)
**Performance Goals**: page shows list < 2 s; status changes visible < 5 s (poll every 3 s)
**Constraints**: offline (no CDN assets), port 3000, runner base URL `http://localhost:8000` (override with `RUNNER_URL`)
**Scale/Scope**: tens to a few hundred runs; single page in this ticket, more pages in later tickets

## Constitution Check

The constitution (`.specify/memory/constitution.md`) is still the unfilled template: no ratified principles, so no gates to evaluate. Self-imposed principles used instead: keep it simple (no framework, no build step), test pure logic, never show ids where names exist (PO rule G3).

Post-design re-check: still no violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-runs-list/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── runner-consumed.md   # runner routes the app depends on
│   └── app-http.md          # routes Run control exposes
└── tasks.md
```

### Source Code (repository root)

```text
/app
├── start.sh                 # starts server on port 3000
├── package.json             # "type": "module", test script
├── server/
│   ├── index.js             # http server: /, /api/runs, /static/*
│   └── runner.js            # runner client: fetch runs + catalogue, build view rows
├── public/
│   ├── render.js            # shared (server + browser): labels, date format, table HTML
│   ├── app.js               # browser: poll /api/runs, re-render, error banner
│   └── style.css
└── tests/
    ├── render.test.js
    └── server.test.js       # against an in-process stub runner
```

**Structure Decision**: single project; `public/render.js` is an ES module imported by both the server and the browser so the server-rendered and refreshed tables are identical.

## Complexity Tracking

None.
