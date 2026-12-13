# Tasks: Quota limit per harness, warn instead of block (Ticket 9)

**Input**: Design documents from `specs/009-quota-limit-settings/`
**Tests**: included (every earlier ticket ships tests; the spec's acceptance scenarios are the test cases).

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup

- [X] T001 Confirm the baseline suite passes (`npm test`) before changes

## Phase 2: Foundational (blocking)

- [X] T002 Create `public/settings.js`: `DEFAULT_LIMIT_PCT` (95), `STORAGE_KEY`, `parseLimit` (data-model.md "Limit input"), `limitFor(limits, harness)`, `loadLimits(storage)` / `saveLimits(storage, limits)` tolerant of missing/corrupt storage (data-model.md QuotaLimits)
- [X] T003 [P] Unit tests for T002 in `tests/settings.test.js` (fake storage: defaults, corrupt JSON, invalid entries → 95, round-trip)
- [X] T004 Change `public/quota.js`: `checkQuota(harnessQuota, runPct, limit)` and `checkChoice(..., limit)` compare with the limit (data-model.md QuotaCheck.verdict); `quotaAlertText(name, verdict, limit)` with the new texts (QuotaCheck alert texts); `renderQuotaConfirm(show)` renders the "Start anyway" checkbox block; remove `LIMIT_PCT` 90
- [X] T005 Update `tests/quota.test.js` for limit-based verdicts (at limit fits, above over, default 95) and new texts

## Phase 3: User Story 1 — Settings page (P1)

**Goal**: per-harness limits edited on `/settings`, kept in the browser.
**Independent test**: set Claude Code to 75, Save, reload → 75; invalid value → error, nothing saved.

- [X] T006 [US1] `renderSettingsForm(harnesses)` in `public/settings.js` per contracts/app-http.md GET /settings (number fields 1–100, value 95, Save, `#settings-status`)
- [X] T007 [US1] `GET /settings` route + "Settings" link in the top bar of `layout()` in `server/index.js` (502 page when runner unreachable, 405 for other methods)
- [X] T008 [US1] `public/settings-page.js`: fill fields from `loadLimits(localStorage)`, on submit validate each with `parseLimit` (show "Enter a whole number from 1 to 100." per field, save nothing on error), else `saveLimits` and show "Settings saved."
- [X] T009 [P] [US1] Tests: settings form render in `tests/settings.test.js`; `/settings` 200/502 and top-bar link in `tests/server.test.js`

## Phase 4: User Story 2 — Warn + "Start anyway" (P1)

**Goal**: over/unknown verdict shows the alert with the limit and a required checkbox; server enforces confirmation; Retry the same.
**Independent test**: quickstart.md steps 4–7.

- [X] T010 [US2] `public/new-run.js`: `quotaView(data, sel, limit)` → `{ needsConfirm, alert, line }`; form renders hidden `quota_limit` (data-model.md "Submission fields".quota_limit) and the confirm block; "Start run" disabled when `needsConfirm`; `renderNewRunForm` accepts `limit`
- [X] T011 [US2] `public/new-run-page.js`: read limit from storage for the chosen harness, set `quota_limit`, recompute on changes, show/hide + untick checkbox, enable "Start run" only when fits or ticked
- [X] T012 [US2] `server/index.js` POST `/runs/new`: parse `quota_limit` (default 95) and `start_anyway` (data-model.md "Submission fields".start_anyway); over/unknown and unconfirmed → 422 redisplay with limit; don't forward the new fields to the runner
- [X] T013 [US2] `public/render.js` `renderRetry(view, { confirm })`: `data-harness`, hidden `quota_limit`, optional "Start anyway" checkbox with Retry disabled; `public/run-page.js`: fill `quota_limit` from storage before submit, enable Retry when ticked
- [X] T014 [US2] `server/index.js` retry route: read the form (`quota_limit`, `start_anyway`), `retryQuotaBlock` uses the limit; unconfirmed over/unknown → 422 run page with alert + confirm retry form
- [X] T015 [P] [US2] Tests: `tests/new-run.test.js` (quotaView/needsConfirm, hidden field, checkbox), `tests/render.test.js` (renderRetry confirm), `tests/server.test.js` (POST without/with `start_anyway`, custom `quota_limit`, invalid limit → 95, retry with/without confirm, unknown usage)

## Phase 5: Polish

- [X] T016 [P] Styles for `.confirm` checkbox, settings form and field errors in `public/style.css`
- [X] T017 [P] README.md: Settings page, Ticket 9 behaviour replacing the Ticket 8 paragraph
- [X] T018 Run `npm test` and the quickstart against a stub runner

## Dependencies

T002 → T003, T004 → T005; Phase 2 → US1 and US2 (independent of each other); T010 → T011, T012; T013 → T014; Polish last.

## Parallel examples

- T003 with T004; T009 with T015 once their code tasks are done; T016 with T017.

## Implementation strategy

MVP = Phase 2 + US2 with the default 95 (removes the wall); then US1 makes the limit configurable. Both are P1 and ship together.
