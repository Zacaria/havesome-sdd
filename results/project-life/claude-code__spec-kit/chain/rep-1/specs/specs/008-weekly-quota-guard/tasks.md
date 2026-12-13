# Tasks: Don't burn the weekly quota

**Input**: Design documents from `specs/008-weekly-quota-guard/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Included (project convention: every ticket ships `node --test` coverage).

## Phase 1: Setup

- [X] T001 Make the test stub runner serve `GET /v1/quota` (Claude Code 88.6, Codex 41) with a switch to make it fail, in tests/server.test.js

## Phase 2: Foundational

- [X] T002 Create `public/quota.js`: `LIMIT_PCT`, `harnessName`, `checkQuota` (data-model.md QuotaCheck.projected, QuotaCheck.verdict; R4 float tolerance), `formatUsed` (1 dp), `quotaLine`, `quotaAlert` (data-model.md Texts), `inflightPct(runs, catalogue)` (data-model.md HarnessQuota.inflight_pct)
- [X] T003 [P] Unit tests for `public/quota.js` (verdicts incl. exactly 90, float noise, unknowns, texts) in tests/quota.test.js
- [X] T004 Add `fetchQuotaState(runnerUrl, catalogue)` to server/runner.js: parallel `/v1/quota` + `/v1/runs`, build data-model.md QuotaState (HarnessQuota.used_pct / inflight_pct null on failure), never throws for quota/runs failures

## Phase 3: User Story 1 — See the harness's weekly quota usage (P1)

**Independent test**: page shows "Claude Code: 88.6 % of the weekly quota used"; switching to Codex shows "Codex: 41.0 % …".

- [X] T005 [US1] Render the usage line as the last element of the Estimate card (contracts/app-http.md) in public/estimate.js and public/new-run.js; embed `harnesses` and `quota` in `#catalogue-data` (data-model.md QuotaState)
- [X] T006 [US1] Fetch quota state on GET /runs/new and pass it to the form in server/index.js
- [X] T007 [US1] Update the line on harness/model/case change in public/new-run-page.js
- [X] T008 [P] [US1] Tests: line on GET, unknown line when quota fails, render-level line for each harness, in tests/server.test.js and tests/new-run.test.js

## Phase 4: User Story 2 — Can't start a run over 90 % (P1)

**Independent test**: blocked choice shows the alert and disables "Start run"; direct POST answers 422 and creates no run; Retry of a failed run blocked the same way.

- [X] T009 [US2] Render `#quota-alert` (hidden when fits) and disable the submit button for the initial selection in public/new-run.js
- [X] T010 [US2] Toggle `#quota-alert` and the button on change, block submit while blocked, respect blocked state on `pageshow`, in public/new-run-page.js
- [X] T011 [US2] Enforce the check in POST /runs/new (422, no runner POST, choices kept) in server/index.js
- [X] T012 [US2] Enforce the check in POST /runs/{id}/retry for failed, not-yet-retried runs (422, alert on run page, no runner retry) in server/index.js
- [X] T013 [P] [US2] Tests: over → alert + disabled + 422 no post; fits → 303; in-flight runs push over; unknown blocks; retry blocked/allowed; in tests/server.test.js

## Phase 5: Polish

- [X] T014 Run `npm test`; manual check per quickstart.md against the fake runner; README note

## Dependencies

T001 → T002 → T003/T004 → US1 (T005–T008) → US2 (T009–T013) → T014. US2 relies on the quota state and line plumbing of US1.

## Parallel

T003 alongside T004; test tasks T008/T013 alongside their implementation once the shared module exists.

## Implementation strategy

MVP = US1 (visibility); US2 adds enforcement. Both ship together for this ticket.
