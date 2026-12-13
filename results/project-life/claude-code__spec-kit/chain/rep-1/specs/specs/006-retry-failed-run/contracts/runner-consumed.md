# Runner routes consumed — added in ticket 6 (see /opt/runner/API.md)
- Run object fields `attempt`, `retry_of`, `retried_by` (on `GET /v1/runs` and `GET /v1/runs/{id}`).
- `POST /v1/runs/{id}/retry` (no body)
  - `201` (any 2xx) → the new run (same label and config, `attempt` + 1, `retry_of` set, status `queued`)
  - `409` → `{ error, message }`; codes `not_failed`, `already_retried`
  - `404` → unknown run
Plus ticket 1–5 routes.
