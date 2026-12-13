# Runner routes consumed — added in ticket 2 (see /opt/runner/API.md)
- `GET /v1/approaches` → `{ approaches: [{id,name}] }`
- `POST /v1/runs` body `{ label, config: { case, harness, approach, model } }`
  - `201` → run object (status `queued`)
  - `400` → `{ error, message, field }`; codes `invalid_case`, `invalid_harness`, `invalid_approach`, `invalid_model`, `model_harness_mismatch`, `model_deprecated`, `invalid_label`
Plus ticket 1 routes (`/v1/runs`, `/v1/cases`, `/v1/harnesses`, `/v1/models`).
