# Tasks

## 1. Pure quota logic

- [x] 1.1 Add `formatUsedPct`, `usedPct` and `quotaLinesHtml` to `public/new-run-view.js` (one line per catalogue harness, "<name>: 88.6 % of the weekly quota used", "unknown" when there is no number). Verify with new tests in `test/quota-view.test.mjs`: one decimal (41 → "41.0", 89.56 → "89.6"), missing harness, unknown harness ids not shown, names escaped.
- [x] 1.2 Add `projectQuota` (reported usage + this run's estimate as shown; unknown when anything is missing) and `quotaBlockMessage` to `public/new-run-view.js`. Verify with tests: 88.6 + 0.44 ok; 89.6 + 0.44 over with the exact message; 89.56 + 0.44 is exactly 90 and ok; float noise such as 89.6 + 0.4 ok; only the selected harness's usage counts; null quota, missing harness, or unknown estimate → "Cannot check the weekly quota of Claude Code."

## 2. New run page

- [x] 2.1 In `public/new-run.html`, add a "Weekly quota" section (lines + `#quota-alert` with `role="alert"`) under the Estimate section. Verify that the page serves it (`npm test` server test or curl `/runs/new`).
- [x] 2.2 In `public/new-run.js`, poll `/v1/quota` every 2 s, render the lines, show or hide the quota alert, and disable "Start run" when blocked. Recheck with fresh data on submit and do not POST when blocked. Verify in the browser against the fake runner: Claude Opus is allowed at 88.6 %; after `POST /_admin/quota {"harness":"claude-code","used_pct":89.6}` it is blocked with the exact message; Codex stays allowed.
- [x] 2.3 Update README (New run page section) for the quota lines and the 90 % guard, and verify that the text matches the behaviour.

## 3. Retry guard

- [x] 3.1 In `public/run.js`, before `POST /retry`, fetch the catalogue and quota, then call `projectQuota` with the failed run's config. When blocked, show the message in `#alert`, re-enable "Retry" and send no request. Verify against the fake runner: with Claude Code at 89.8, retrying r-0006 shows the alert and creates no run; at 88.6 the retry opens. Update the README run page paragraph.

## 4. Integration

- [x] 4.1 Run `npm test`; all tests pass.

## Workflow follow-up

- Archive the change with the OpenSpec archive workflow (syncs `run-quota` into `openspec/specs/`).
