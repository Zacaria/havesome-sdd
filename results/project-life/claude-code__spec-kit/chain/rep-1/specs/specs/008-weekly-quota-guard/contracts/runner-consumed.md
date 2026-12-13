# Runner routes consumed (Ticket 8)

- `GET /v1/quota` (new): `{ window: {starts_at, resets_at}, harnesses: [{ harness, used_pct }] }`. Only `harnesses[].harness` / `used_pct` are read.
- `GET /v1/runs` (existing): `status` and `config.{harness, case, model}` of each run, for in-flight estimates.
- `GET /v1/runs/{id}` (existing): config of the run being retried.
- `GET /v1/cases`, `/v1/models`, `/v1/harnesses`: unchanged.
