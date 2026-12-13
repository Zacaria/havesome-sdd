# Runner contract consumed — Ticket 10

- No new route.
- `GET /v1/runs` / `GET /v1/runs/{id}`: now also read `result.cost.cached_tokens` (missing → 0).
- `GET /v1/models`: now also read `price.cached_input_per_mtok` for run cost (already read by the New run page).
- `GET /v1/quota`: now also read `window.starts_at` and `window.resets_at` (ISO 8601) for the runs list. Failure or invalid window → weekly total unknown; the list still renders.
