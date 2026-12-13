# App HTTP — added in ticket 7

- `GET /` — each runs row starts with `<input type="checkbox" name="run" value="<id>" form="compare-form" aria-label="Select <id>">`. Above the table: `<form id="compare-form" action="/compare" method="get"><button type="submit" disabled>Compare</button></form>`. The button is enabled only with exactly two ticked.
- `GET /compare?run=<id>&run=<id>` → `303` to `/compare?a=<older>&b=<newer>` (by id); anything other than 2 different ids → 400.
- `GET /compare?a=<id>&b=<id>` → `200` HTML comparison table (`table.compare`): the header row is an empty cell, a's id, b's id (linked to `/runs/<id>`), then "Difference"; the rows are Label, Case, Harness, Approach, Model, Tests, Duration, Input tokens, Output tokens.
  - missing/empty `a` or `b`, or `a == b` → `400` "Pick two different runs to compare."
  - unknown id → `404` "Run not found" page
  - runner unreachable → `200` with the banner "Can't reach the runner. Retrying…"
- `GET /api/compare?a=<id>&b=<id>` → `200 { a: RunView, b: RunView }`; `400 { error: 'invalid_pair' }`; `404 { error: 'not_found' }`; `502 { error: 'runner_unavailable' }`.
