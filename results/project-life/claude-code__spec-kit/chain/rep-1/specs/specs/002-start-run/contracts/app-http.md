# Run control HTTP — changes in ticket 2

## `GET /` (changed)
Adds a link `<a class="button" href="/runs/new">New run</a>` next to the "Runs" heading.

## `GET /runs/new`
200 HTML, title "New run". `<form method="post" action="/runs/new">` with:
- `<input name="label" required maxlength="60">` (label "Label")
- `<select name="case">`, `<select name="harness">`, `<select name="approach">`, `<select name="model">` — option `value` = id, text = name; defaults per data-model.md.
- `<button type="submit">Start run</button>`, plus a "Cancel" link to `/`.
Runner unavailable: 502 HTML page with `role="alert"` "Can't reach the runner. Try again in a moment." and no form.

## `POST /runs/new` (`application/x-www-form-urlencoded`)
- Runner `201` → `303 See Other`, `Location: /`.
- Runner `4xx` → `422` HTML: the form with submitted values and `<div role="alert" class="banner error">{runner message}</div>`.
- Runner unreachable / 5xx / bad JSON → `502` HTML: the form with submitted values (if catalogue loads) and alert "Can't reach the runner. The run was not started."
- Body > 16 KB → 413.

## Methods
`POST` allowed only on `/runs/new`; other non-GET/HEAD → 405.
