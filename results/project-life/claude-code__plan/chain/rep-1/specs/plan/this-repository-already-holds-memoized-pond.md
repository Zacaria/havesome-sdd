# Ticket 7 — Compare two runs (DRAFT, pending PO answers)

## Context
Users want to compare two runs side by side (typically the same case with two approaches): configuration, score, duration, tokens, and the difference between them. The comparison needs its own shareable URL.

The app is a vanilla-JS single-page app: `server.mjs` serves static files, proxies `/api/*` to the runner, and sends unknown paths to `index.html`. `public/app.js` has the routing (`currentView`/`route`/`navigate`, plus a link-click interceptor) and the views (list, new, run). The runner has no compare endpoint (`/v1/compare` returns 404), so the comparison is built on the client from `GET /v1/runs/:id` ×2.
Run data: `config {case, harness, approach, model, protocol}`, `result.tests {passed,total}` (null if failed), `result.cost {input_tokens, output_tokens, cached_tokens, duration_s}`, `result` null while running.

## Approach (tentative)
- **List selection**: add a checkbox column to `#runs`. Keep the selected ids in a Set that survives the 2s re-render. Add a "Compare" button, enabled only when exactly 2 runs are selected; it navigates to the compare URL.
- **Route**: `/compare?a=<id>&b=<id>` (URL format to be confirmed). Add a `compare` view in `currentView()`/`route()` and in the click interceptor; add `<section id="compare-view">` to index.html.
- **Compare page**: a table with one column per run plus a Difference column. Rows: Run (link), Label, Case/Harness/Approach/Model/Protocol (rows that differ are highlighted), Status, Score, Duration, Input/Output/Cached tokens. Polls with the existing `generation`/`timer` pattern while either run is still in progress; handles 404 and runner-unreachable.
- **Pure, exported helpers** (in the style of the existing ones): `compareIdsFromLocation`, `comparePath(a,b)`, `scoreOf(run)`, `formatDelta(...)`, `compareRows(a,b)`. Reuse `formatDuration`, `formatCreated`, `STATUS_LABELS`, `runPath`, `names`.

## Files
- `public/app.js`, `public/index.html`, `public/styles.css`

## Verification
- Start `start.sh` against the runner on :8000. Select r-0001 and r-0002 (toy/plan, two models), click Compare, and check the values and differences. Reload the URL directly; try an unknown id, a failed run (r-0009, no score), and the same id twice.
