# Run control HTTP (port 3000)

## `GET /`
HTML page "Run control" with heading "Runs" and a table, columns in order:
Id | Label | Case | Harness | Model | Created | Status.
One `<tr data-run-id="r-0011">` per run, newest first. Status cell: `<span class="status status-done">Done</span>`.
Empty: "No runs yet." Runner down: banner (`role="alert"`) "Can't reach the runner. Retrying…".

## `GET /api/runs`
200 `{ "runs": RunRow[] }` (see data-model.md)
502 `{ "error": "runner_unavailable", "message": "…" }`

## `GET /static/*`
Files from `public/` (render.js, app.js, style.css). 404 otherwise.
