# Proposal

## Why

Our subscriptions have a weekly quota per harness, and we have hit it twice. The New run page shows only the run's own share ("Estimated quota"). It does not show how much of the week is already used, and nothing stops a run that pushes the harness past the limit. The runner does not check quota: it leaves that rule to the client.

## What Changes

- The New run page shows the weekly quota already used, under the Estimate section, with one line per harness: "Claude Code: 88.6 % of the weekly quota used" (one decimal). The usage refreshes every 2 s while the page is open.
- The page computes the selected harness's projected usage: the reported `used_pct` plus the estimated quota of the run being started. When the projection is above 90 %, "Start run" is disabled and an alert reads "This run would take Claude Code over 90 % of its weekly quota." Exactly 90 % is allowed. There is no override.
- When the projection cannot be computed (quota unreachable, harness missing from the quota report, or an estimate is unknown), "Start run" is disabled and an alert explains that the weekly quota cannot be checked.
- The check runs again, with fresh data, when "Start run" is pressed.
- The run page's "Retry" button follows the same rule. A retry is a new run with the same config, so it is checked first, and a blocked retry shows the same alert without asking the runner.

## Capabilities

### New Capabilities
- `run-quota`: weekly subscription quota usage shown before starting a run, and the 90 % guard on starting and retrying runs.

### Modified Capabilities
<!-- None: the existing "Estimated quota" line (run-estimate), the Start run flow (run-start) and Retry (run-retry) keep their requirements; the guard adds conditions in run-quota. -->

## Impact

- `public/new-run-view.js` (pure quota helpers and rendering), `public/new-run.html`, `public/new-run.js`.
- `public/run.js` (check before retry), reusing the same pure helpers.
- Runner API used: `GET /v1/quota`, `GET /v1/cases`, `GET /v1/harnesses`, `GET /v1/models`, all already proxied. No server change.
- Tests in `test/quota-view.test.mjs`; README update.
