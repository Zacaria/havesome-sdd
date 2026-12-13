# Data Model: Don't burn the weekly quota

## HarnessQuota (per harness id, built by the server)
- `used_pct`: number | null — from `GET /v1/quota`; null if the call failed or the harness is not listed.
- `inflight_pct`: number | null — sum of `estimateRun(case, model).quotaPct` over the harness's runs with status not `done`/`failed`; null if the runs call failed or any estimate is null. 0 when there are none.

## QuotaState
- `{ [harnessId]: HarnessQuota }` — embedded in `#catalogue-data` as `quota`, alongside `harnesses: [{ id, name }]`.

## QuotaCheck (`checkQuota(harnessQuota, runPct)`)
- `projected`: number | null = used_pct + inflight_pct + runPct (null if any is null).
- `verdict`: `fits` (projected ≤ 90) | `over` (> 90) | `unknown`.
- `LIMIT_PCT = 90`.

## Texts
- Line: `"<Harness>: <used 1 dp> % of the weekly quota used"`; unknown used: `"<Harness>: weekly quota usage unknown"`.
- Alert over: `"This run would take <Harness> over 90 % of its weekly quota."`
- Alert unknown: `"The weekly quota usage of <Harness> is unknown, so this run can't be started."`
- `<Harness>`: harness `name`, else its id.
