# Implementation Plan: Don't burn the weekly quota

**Branch**: `008-weekly-quota-guard` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

## Summary

Read the runner's `GET /v1/quota` (per-harness `used_pct`) and its runs list, add the Ticket 3 estimates of the harness's queued/running runs and of this run, and block any start (New run or Retry) whose projected usage is over 90 % or unknown. The New run page shows "<Harness>: 88.6 % of the weekly quota used" at the bottom of the Estimate section, and a `role="alert"` banner plus a disabled "Start run" when blocked; the browser recomputes on every choice change from data embedded in the page. The server re-checks on POST and on Retry.

## Technical Context

**Language/Version**: JavaScript (ES modules), Node 24
**Primary Dependencies**: none (node:http, fetch)
**Storage**: none (runner is the source of truth)
**Testing**: `node --test` (tests/*.test.js), in-process stub runner
**Target Platform**: Linux server + evergreen browsers
**Project Type**: web app (server-rendered HTML + shared render modules)
**Performance Goals**: quota and runs fetched in parallel with the catalogue (one round-trip)
**Constraints**: offline, no dependencies; same check module on server and browser
**Scale/Scope**: one new shared module, New run page + POST + Retry changes

## Constitution Check

The constitution is the unfilled template: no gates. Following the conventions of earlier tickets (shared pure modules, server-side enforcement, tests per story). PASS (pre and post design).

## Project Structure

### Documentation (this feature)

```text
specs/008-weekly-quota-guard/
├── plan.md, research.md, data-model.md, quickstart.md
├── contracts/app-http.md, contracts/runner-consumed.md
└── tasks.md
```

### Source Code

```text
public/quota.js          # NEW: projection, verdict, line + alert rendering (shared)
public/new-run.js        # embed harnesses + quota state; render line and alert
public/new-run-page.js   # recompute on change; keep button disabled while blocked
public/estimate.js       # Estimate section gets the quota line slot
server/runner.js         # fetchQuotaState(runnerUrl, catalogue)
server/index.js          # GET/POST /runs/new and POST /runs/{id}/retry enforce the rule
tests/quota.test.js      # NEW: unit tests of the check
tests/server.test.js, tests/new-run.test.js  # stub serves /v1/quota; new cases
```

**Structure Decision**: Follow the existing layout (server + shared public modules).

## Complexity Tracking

None.
