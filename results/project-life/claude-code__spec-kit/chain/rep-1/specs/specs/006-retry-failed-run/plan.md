# Implementation Plan: Retry a failed run

**Branch**: `006-retry-failed-run` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/006-retry-failed-run/spec.md`

## Summary

A failed, not-yet-retried run's page gets a "Retry" button (a plain HTML form under the "Reason: …" line) that posts to the app; the app calls the runner's `POST /v1/runs/{id}/retry` and redirects (303) to the new run's page. Refusals re-render the run page with the runner's message in an alert. The run view gains `attempt`, `retry_of`, `retried_by`: the page shows "Retry of <id>" (details row) and "Retried as <id>" (in place of the button); the runs list shows "(attempt N)" after the label when N > 1.

## Technical Context

**Language/Version**: Node.js 24, ES modules, no dependencies (as tickets 1–5)

**Primary Dependencies**: none (node:http, fetch)

**Storage**: N/A (the runner holds runs)

**Testing**: `node --test` (tests/*.test.js), stub runner over HTTP

**Target Platform**: Linux server + evergreen browser

**Project Type**: web app (server-rendered HTML + small browser modules)

**Performance Goals**: retry round-trip bounded by runner timeout (8 s, as POST /v1/runs)

**Constraints**: works offline; works without JavaScript (form post); shared render modules for server and browser

**Scale/Scope**: one new route, one runner call, render changes in `public/render.js`, small JS enhancement in `public/run-page.js`

## Constitution Check

The constitution (`.specify/memory/constitution.md`) is the unfilled template: no principles to gate on. Project conventions from earlier tickets are kept: no dependencies, shared render modules, runner refusals shown as is (R2.5), tests offline. PASS (pre- and post-design).

## Project Structure

### Documentation (this feature)

```text
specs/006-retry-failed-run/
├── plan.md  research.md  data-model.md  quickstart.md
├── contracts/app-http.md  contracts/runner-consumed.md
└── tasks.md
```

### Source Code (repository root)

```text
server/runner.js      # + retryRun(); RunView/RunRow gain attempt, retry_of, retried_by
server/index.js       # + POST /runs/<id>/retry; run page accepts an alert
public/render.js      # + "Retry of" row, Retry form / "Retried as", "(attempt N)" in list
public/run-page.js    # + disable button "Retrying…" on submit; reset on bfcache restore
public/style.css      # minor styles
tests/                # render + server tests
```

**Structure Decision**: same single-project layout as tickets 1–5.

## Complexity Tracking

None.
