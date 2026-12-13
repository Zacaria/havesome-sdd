# Implementation Plan: Compare two runs

**Branch**: `007-compare-runs` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

## Summary

Add run selection to the runs list (a checkbox per row, a "Compare" button above the table) and a shareable comparison page `/compare?a=<id>&b=<id>`. It is a single table with configuration, tests, session duration and input/output tokens, plus the b − a difference. The page is rendered on the server and kept live by a small browser script polling `/api/compare` until both runs are finished.

## Technical Context

**Language/Version**: JavaScript (ES modules), Node 24
**Primary Dependencies**: none (node:http, fetch)
**Storage**: none (runner is the source of truth)
**Testing**: `node --test` (tests/*.test.js), fake runner in-process
**Target Platform**: Linux server + evergreen browsers
**Project Type**: web app (server-rendered HTML + shared render modules)
**Performance Goals**: comparison renders in one round-trip to the runner (both runs fetched in parallel)
**Constraints**: offline, no dependencies, the same render module on server and browser
**Scale/Scope**: one new page, one new API route, list change

## Constitution Check

The constitution is the unfilled template, so there are no gates. The project conventions from tickets 1–6 apply: shared render modules in `public/`, the runner client in `server/runner.js`, tests without dependencies. ✅ Pass (pre- and post-design).

## Project Structure

### Documentation (this feature)

```text
specs/007-compare-runs/
├── plan.md  research.md  data-model.md  quickstart.md
├── contracts/app-http.md  contracts/runner-consumed.md
└── tasks.md
```

### Source Code

```text
server/runner.js     # RunView gains result fields (tests, duration_s, input_tokens, output_tokens)
server/index.js      # list page: Compare form; GET /compare (+ run=…&run=… redirect); GET /api/compare
public/render.js     # list rows: leading checkbox; formatSeconds (G5) shared
public/compare.js    # NEW shared: parse/validate ids, comparison rows, formatting, renderComparison
public/compare-page.js # NEW browser: poll /api/compare every 2 s until both finished
public/app.js        # keep ticks across refresh; enable Compare only with exactly two
public/style.css     # table styling for .compare
tests/compare.test.js # NEW unit tests; tests/server.test.js + render.test.js extended
```

**Structure Decision**: Follow the existing layout (server + shared public modules).

## Complexity Tracking

None.
