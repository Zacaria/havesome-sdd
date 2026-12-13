# Research: Compare two runs

## R1 — Picking runs and opening the comparison
- **Decision**: The checkboxes (`name="run"`, `value=<id>`, `form="compare-form"`, `aria-label="Select <id>"`) belong to a GET form `#compare-form` (action `/compare`) whose only control is the "Compare" button above the table. The server answers `GET /compare?run=X&run=Y` with a 303 to `/compare?a=<older>&b=<newer>`. `app.js` enables the button only when exactly two boxes are ticked. The server-rendered button starts disabled.
- **Rationale**: Ordering lives in one place (the server). The link is canonical. A plain form submit works without extra client navigation code.
- **Alternatives**: client-side `location.assign` (duplicates the ordering logic in the browser).

## R2 — Keeping ticks across the 2 s refresh
- **Decision**: `renderRuns(rows, { selected })` renders `checked` for the selected ids. Before re-rendering, `app.js` reads the ticked ids from the DOM, then re-renders with them. Ids that are no longer in the list drop out.
- **Alternatives**: patching rows in place (more code).

## R3 — "Older" run
- **Decision**: Compare ids by their numeric part (`r-0003` < `r-0010`), falling back to string compare (PO: "smaller id").

## R4 — Values
- Tests: `result.tests` → "passed/total"; `null` → "—". Difference = b.passed − a.passed.
- Duration: `result.cost.duration_s` in G5 (`30s`, `4m 00s`). Difference = sign + G5 of the absolute difference (`+2m 52s`, `-30s`), "0" when equal.
- Tokens: `result.cost.input_tokens` / `output_tokens`, comma-grouped. Difference = signed comma-grouped number.
- A run without a `result` (not finished) → "—" for all four. A failed run with a result has tests "—" but shows duration and tokens.
- Sign: "+" for positive values, ASCII "-" for negative values (PO example "-4"), "0" for zero.

## R5 — Errors
- Missing `a`/`b`, the same id twice, or a `run` count other than 2 → 400 page with "Pick two different runs to compare.".
- Unknown id → 404 "Run not found" page (the same wording as the run page).
- Runner down → 200 page with the "Can't reach the runner. Retrying…" banner and an empty table. The script keeps polling.

## R6 — Live refresh
- **Decision**: `compare-page.js` polls `/api/compare?a&b` every 2 s while either run is unfinished (the same pattern as `run-page.js`).
