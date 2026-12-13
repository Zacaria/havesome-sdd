# Research: Don't burn the weekly quota

## R1 — Source of usage
- **Decision**: `GET /v1/quota` → `harnesses[].used_pct` (per harness id). The window dates are not used (spec: no reset line).
- **Rationale**: Only source; the runner leaves the rule to the client (`/opt/runner/API.md`).

## R2 — In-flight runs
- **Decision**: `used_pct` counts only finished runs, so add the Ticket 3 estimate (`estimateRun(case, model).quotaPct`) of every run of the harness whose status is not `done`/`failed`, using the full catalogue (deprecated models included).
- **Alternatives**: ignore them (lets two back-to-back runs breach the limit).

## R3 — Unknown
- **Decision**: quota or runs call fails, harness missing from the report, or any needed estimate is null → verdict `unknown` → blocked. The page still renders (the catalogue is enough for the form).

## R4 — Comparison and rounding
- **Decision**: projected = used + inflight + this; blocked when `roundHalfUp(projected, 6) > 90` (removes float noise such as 88.6 + 1.4). Displayed usage: `roundHalfUp(used, 1).toFixed(1)`.

## R5 — Where the rule runs
- **Decision**: shared `public/quota.js` used by the server render, the POST handler, the Retry handler and the browser. The browser receives per-harness `{ used_pct, inflight_pct }` precomputed by the server, so it does not need the runs list.
- **Rationale**: Same text and verdict everywhere; server enforcement covers stale pages and direct posts.

## R6 — Placement
- **Decision**: the usage line is the last element of the Estimate card (`<p data-field="quota-used">`), always present (it depends only on the harness). The alert is a `#quota-alert` banner (`role="alert"`) above the form, rendered by the server when the initial choice is blocked and toggled by the browser. A refused POST re-renders the page with the user's choices, so the same banner appears (HTTP 422); no duplicate `#form-error`.

## R7 — Retry
- **Decision**: on `POST /runs/{id}/retry`, fetch the run; when it is `failed` and not yet retried, run the check with its harness/case/model; if blocked, answer 422 with the run page and the alert, without calling the runner. Otherwise the runner's own rules apply as before. If the run or the quota data cannot be fetched, the existing unavailable/unknown paths apply (unknown blocks).
