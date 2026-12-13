# Runner routes consumed (added in ticket 4) — see /opt/runner/API.md
- `GET /v1/runs/{id}` → the run object; `404` when unknown.
- `GET /v1/cases`, `/v1/harnesses`, `/v1/approaches`, `/v1/models` → names.
Network error, non-2xx other than 404, or bad JSON → "runner unavailable".
