# Proposal

## Why

People following a run have to reload its page to see how far it has got, and the page only shows the current status, not when each phase started or how long it took. They want to see the run's progress on the page as it happens, and the run list should keep up just as quickly.

## What Changes

- The run page shows a phase timeline under the run's fields: one row each for Queued, Building, In session and Verifying, with the time each phase started (`HH:MM:SS`) and how long it took (`30s`, `4m 00s`, `33m 13s`).
- The phase in progress shows its start time and "in progress". Phases not reached yet show "Waiting".
- On a failed run, the phase that failed shows "Failed", the phases after it show nothing, and "Reason: <failure reason>" appears under the timeline, as literal text. This replaces the rule that the run page does not show phases or failure. Attempt, retry links and results are still not shown.
- The run page refreshes every 2 seconds (instead of at least every 5), and stops refreshing once the run is done or failed.
- The run list refreshes every 2 seconds (instead of at least every 5).

## Capabilities

### New Capabilities
- `run-timeline`: the phase timeline on a run's page, covering phase rows, start times, durations, waiting, in-progress and failed phases, and the failure reason.

### Modified Capabilities
- `run-detail`: "Run page content" no longer excludes phases and failure. "Run page stays current" changes to refresh every 2 seconds and stop once the run is done or failed.
- `run-list`: "List stays current" changes from at least every 5 seconds to every 2 seconds.

## Impact

- `public/run-view.js`: pure timeline helpers (phase rows, time and duration formatting) and rendering.
- `public/run.js`: 2 s polling, which stops on done/failed.
- `public/app.js`: 2 s polling.
- `public/style.css`: timeline styling.
- `test/run-view.test.mjs`: timeline tests. `README.md`: run page description.
- No runner API or server changes: the timeline uses the run object's `phases` and `failure`, which the page already fetches.
