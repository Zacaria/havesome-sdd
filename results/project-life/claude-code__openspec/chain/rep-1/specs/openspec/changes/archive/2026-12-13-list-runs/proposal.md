# Proposal

## Why

The team launches benchmark runs all week and loses track of them: there is no place to see what has been launched and how far each run has got. Run control starts with a home page that lists every run from the runner at a glance (Ticket 1).

## What Changes

- New web app **Run control** in `/app`, started by `/app/start.sh` on port 3000. It is self-contained (no internet access at use time, no third-party packages).
- The home page (`/`) lists every run the runner knows, newest first, in a table with exactly seven columns: **Run, Label, Case, Harness, Model, Status, Created**.
- Case, harness and model show their human-readable names from the runner's catalogue (e.g. "Bill splitter", "Claude Code", "Claude Sonnet") rather than ids.
- Status shows a human label for the run's current phase: Queued, Building, In session, Verifying, Done, Failed.
- The list refreshes by itself every few seconds, so runs moving through phases are reflected without reloading the page.
- Clear states for "no runs yet" and "runner unreachable".

## Capabilities

### New Capabilities
- `run-list`: The home page listing of all runs: which runs appear, their order, the columns and how each value is shown, refresh, and empty/error states.

### Modified Capabilities
<!-- none -->

## Impact

- New code: Node HTTP server (static files + proxy to the runner), browser page, tests, `start.sh`.
- Depends on runner API routes `GET /v1/runs`, `GET /v1/cases`, `GET /v1/harnesses`, `GET /v1/models` at `http://localhost:8000` (overridable via `RUNNER_URL`).
- Out of scope: starting runs, run detail pages, results, retries, quota (later tickets).
