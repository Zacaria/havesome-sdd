# Retry Run Contract

`POST /api/runs/{id}/retry` requires no request body. It delegates to `POST /v1/runs/{id}/retry`.

- Success returns HTTP 200 and `{ "started": true, "id": "<new id>" }`.
- Missing or invalid source IDs return 404.
- Runner refusals preserve the upstream status and message.
- An unconfirmed outcome returns 502. Reloading detail can recover any recorded successor.

Run detail exposes the runner's nullable `retry_of` and `retried_by` fields unchanged.
