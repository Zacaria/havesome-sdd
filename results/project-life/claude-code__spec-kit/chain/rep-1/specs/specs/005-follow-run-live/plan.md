# Implementation Plan: Follow a run live

**Branch**: `005-follow-run-live` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/005-follow-run-live/spec.md`

## Summary

Add a phase timeline (Queued, Building, In session, Verifying; start `HH:MM:SS` UTC; G5 duration / "in progress" / "Waiting" / "Failed"; "Reason: …" under it) to the run page, rendered by the shared `public/render.js` so the server's first render and the browser's live refresh are identical. The run page polls every 2 s and stops once the run is done or failed; the runs list polls every 2 s. The runner already sends `phases` and `failure`; the app passes them through in its RunView.

## Technical Context

**Language/Version**: JavaScript, Node 24 (ES modules), browser ES modules

**Primary Dependencies**: none (node:http, fetch)

**Storage**: N/A (runner holds the runs)

**Testing**: `node --test` (tests/*.test.js), stub runner in tests/server.test.js

**Target Platform**: Linux server + evergreen browser

**Project Type**: small web app (server-rendered HTML + polling scripts)

**Performance Goals**: change visible within ~2 s

**Constraints**: offline, no dependencies; same markup on server and browser

**Scale/Scope**: one page changed, one shared render module extended, two poll intervals

## Constitution Check

The constitution (`.specify/memory/constitution.md`) is still the unfilled template: no gates to evaluate. Project conventions from tickets 1–4 are followed instead: no dependencies, shared render module, pure logic unit-tested, routes tested against a stub runner. PASS (pre- and post-design).

## Project Structure

### Documentation (this feature)

```text
specs/005-follow-run-live/
├── plan.md, research.md, data-model.md, quickstart.md
├── contracts/app-http.md
└── tasks.md
```

### Source Code (repository root)

```text
server/runner.js      # fetchRunView: + phases, failure
server/index.js       # run page: details + timeline; data-status on #run
public/render.js      # formatClock, formatDuration (G5), timelineRows, renderTimeline, renderRunBody
public/run-page.js    # 2 s polling, stops at done/failed
public/app.js         # 2 s polling
public/style.css      # timeline styles
tests/render.test.js, tests/server.test.js
```

**Structure Decision**: keep the existing single-project layout; no new files except tests additions.

## Complexity Tracking

None.
