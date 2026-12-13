# Run control HTTP — changes in ticket 4

## `GET /` (changed)
In each row, the id and the label are links: `<a href="/runs/{id}">`. Other cells are not links. Same in `/api/runs`-driven live refresh.

## `GET /runs/{id}` (new)
- Known run → 200 HTML. `<title>{label} · Run control</title>`, `<h1 id="run-title">{label}</h1>`, then `<dl class="run-details">` with, in order, `<dt>` Run, Case, Harness, Approach, Model, Status, Created and their values (names; status badge; `<time>`). A "Runs" link back to `/`. Script `run-page.js`.
- Unknown run → 404 HTML, `<h1>Run not found</h1>` and `<a href="/">Runs</a>`.
- Runner unavailable → 200 HTML with the visible banner "Can't reach the runner. Retrying…" and an empty details block (filled by the script).

## `GET /api/runs/{id}` (new)
- 200 `{ "run": RunView }` · 404 `{ "error": "not_found", "message": "Run not found" }` · 502 `{ "error": "runner_unavailable", "message": … }`.

## `POST /runs/new` (changed)
Runner `201` → `303 See Other`, `Location: /runs/{new id}`. Refusals/unreachable unchanged.
