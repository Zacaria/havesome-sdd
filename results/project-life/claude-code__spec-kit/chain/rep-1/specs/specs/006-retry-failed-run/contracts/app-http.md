# App HTTP — changes in ticket 6

## `POST /runs/<id>/retry` (form, no fields)
- Runner accepts → `303 See Other`, `Location: /runs/<new id>`.
- Runner refuses (4xx) → `409` if the runner said 409, `404` if 404, else `422`; HTML run page of `<id>` (fresh) with `<div id="form-error" class="banner error" role="alert">` holding the runner's `message` as is.
- Runner unreachable / 5xx → `502`; same page with the alert "Can't reach the runner. The run was not retried."
- Other methods on `/runs/<id>/retry` → `405`.

## `GET /runs/<id>` — additions
- Details: after "Created", `<dt>Retry of</dt><dd>Retry of <a href="/runs/<orig>"><code><orig></code></a></dd>` when the run is a retry.
- Under "Reason: …" (failed runs only):
  - not retried: `<form class="retry" method="post" action="/runs/<id>/retry"><button type="submit" class="button primary">Retry</button></form>`
  - retried: `<p class="retried-as">Retried as <a href="/runs/<new>"><code><new></code></a></p>`
- While submitting (JS): button disabled, text "Retrying…".

## `GET /api/runs/<id>` — `run` gains `attempt`, `retry_of`, `retried_by`.

## `GET /` and `GET /api/runs`
- Rows gain `attempt`; label cell: `<a href="/runs/<id>">label</a> <span class="attempt">(attempt N)</span>` when N > 1.
