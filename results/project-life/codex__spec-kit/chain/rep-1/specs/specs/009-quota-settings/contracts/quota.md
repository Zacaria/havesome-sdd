# Quota HTTP contract

- `GET /api/quota-settings` returns `{ harnesses: [{ harness, name, limit_pct }] }`.
- `PUT /api/quota-settings` accepts `{ harness, limit_pct }` and returns the saved pair, with HTTP 400 for invalid values or unknown harnesses.
- `GET /api/run-quota` includes `limit_pct` with each harness snapshot.
- Run creation and retry return HTTP 409 with `error: "quota_limit"`, `message`, and `confirmation` when approval is required. Send the confirmation with the same POST in the `X-Quota-Confirmation` header. The server rechecks usage and settings. Unavailable quota data returns HTTP 503.
