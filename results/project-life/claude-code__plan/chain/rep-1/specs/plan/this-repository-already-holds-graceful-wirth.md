# Ticket 8 — Weekly quota guard on "New run" (DRAFT, pending PO answers)

## Context
Weekly harness quotas have been exhausted twice. The New run page must show how much of the
selected harness's weekly quota is already used, and must refuse to start a run whose estimate
would push that harness over 90 %.

## Findings
- Runner exposes `GET /v1/quota` →
  `{ window: { starts_at, resets_at }, harnesses: [{ harness, used_pct }] }`
  (live: claude-code 88.6, codex 41; window starts 2026-12-14, resets 2026-12-21).
- Per-run estimate already exists: `estimateQuota(model, kase)` in `public/app.js:206`,
  shown as "Estimated quota" in `#estimate` (`public/index.html:49-53`), formatted by `formatQuota`.
- `openForm()` (`public/app.js:245`) caches catalog once; `updateDetails()` (`:216`) re-renders on changes.
- `submitForm()` (`:268`) posts to `/api/v1/runs`.

## Approach (tentative)
1. `openForm()`: fetch `/v1/quota` on every open (not cached — usage changes).
2. Pure helpers (exported, testable): `usedQuota(quota, harness)` and
   `wouldExceed(used, estimate, limit = 90)` → `used + estimate > 90`.
3. `#estimate` section: add `#e-used` "Weekly quota used: 88.60 %" (and projected after run),
   plus a warning line when over the limit.
4. Block: disable "Start run" + explanatory message when over; also re-check in `submitForm()`.
5. `updateDetails()` recomputes on case/harness/model change.

## Verification
- Against live runner: Claude Code + Claude Opus + "Model access requests"
  (260k tok × 6 %/Mtok = 1.56 %, 88.6 + 1.56 = 90.16) → blocked;
  "Bill splitter" (0.44 → 89.04) → allowed; Codex anything → allowed.
- Exported helpers unit-checked with `node --input-type=module`.
