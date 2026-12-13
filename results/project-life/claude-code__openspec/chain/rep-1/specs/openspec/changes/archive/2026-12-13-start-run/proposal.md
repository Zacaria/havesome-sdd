# Proposal

## Why

Starting a benchmark run today means calling the runner API by hand. Ticket 2 lets people start a run from Run control: fill a short form, press "Start run", and see the run in the list. When the runner refuses, they are told why.

## What Changes

- New **New run** page at `/runs/new`, reached from a "New run" entry in the site navigation (header, shown on every page next to "Runs").
- The form has five fields, in this order: **Label** (text), **Case**, **Harness**, **Approach**, **Model** (drop-downs showing catalogue names, never ids), and a **Start run** button. Protocol is not on the form; the run is always sent as `one-shot`.
- Each drop-down starts on the first entry of the runner's list. The Model list only holds active models of the selected harness; deprecated models are never offered. Changing the harness selects the first model of the new list.
- "Start run" sends `POST /v1/runs`. On success the browser goes back to the runs list, where the new run is the first row.
- When the runner refuses (4xx) or cannot be reached, the page shows the runner's message as is in an alert (`role="alert"`), keeps the form values, and nothing is created.

## Capabilities

### New Capabilities
- `run-start`: Starting a run from Run control: the New run page, how it is reached, its fields and defaults, model filtering, submission, and how refusals are reported.

### Modified Capabilities
<!-- none: the run list's requirements are unchanged; the navigation entry is owned by run-start -->

## Impact

- `server.mjs`: serve the New run page at `/runs/new`.
- `public/`: new page, script and pure helper module; header navigation added to the home page; styles.
- Tests for the new helpers and the route.
- Uses runner routes `GET /v1/cases`, `/v1/harnesses`, `/v1/approaches`, `/v1/models` and `POST /v1/runs` through the existing `/api` proxy.
- Out of scope: quota checks or warnings, cost estimates, protocol choice, run detail page, retries.
