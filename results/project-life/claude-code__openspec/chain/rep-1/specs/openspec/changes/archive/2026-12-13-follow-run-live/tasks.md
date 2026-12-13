# Tasks

## 1. Timeline logic

- [x] 1.1 Add `formatTimeOfDay` and `formatDuration` to `public/run-view.js`, and verify with tests in `test/run-view.test.mjs` for "08:50:30", "30s", "4m 00s", "33m 13s", "75m 05s" and invalid input
- [x] 1.2 Add `timelineRows(run)` (fixed order, waiting, in progress, failed phase via `failure.phase` or last reached, blank after failure, unknown phases ignored) and `isFinished(run)`, and verify with tests covering done (r-0011 example), session, queued-only, build-failed and failure-without-phase runs

## 2. Rendering

- [x] 2.1 Render the timeline table after the fields in `renderRun`, plus the escaped "Reason: …" line for failed runs, and verify with tests that the rows read correctly, that a `<script>` reason is escaped, and that no reason appears on a running run
- [x] 2.2 Add timeline and reason styles to `public/style.css`, and verify by viewing a run page against the local runner

## 3. Polling

- [x] 3.1 Set `POLL_MS` to 2000 in `public/run.js`, and stop polling after rendering a done or failed run. Verify in the browser against the fake runner that a running run updates and requests stop once it is done
- [x] 3.2 Set `POLL_MS` to 2000 in `public/app.js`, and verify that the list updates without a reload

## 4. Docs and checks

- [x] 4.1 Update `README.md` (run page timeline, 2 s refresh, stops when finished, list 2 s), and verify that it matches the behaviour
- [x] 4.2 Run `npm test` and `openspec validate follow-run-live --strict`, and verify that both pass

## Workflow follow-up

- Archive the change after implementation, so that the main specs are updated.
