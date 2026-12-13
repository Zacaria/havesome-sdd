# Research — Ticket 10

## R1 Cost formula
- Decision: `cost = (input × input_per_mtok + output × output_per_mtok + cached × cached_input_per_mtok) / 1e6`, rounded half up to the cent (existing `roundHalfUp`). Missing `cached_tokens` → 0; missing input/output tokens, or a missing input/output price (or a missing cached price when cached > 0) → unknown (`null`, shown "—").
- Rationale: PO (Q1) — cached tokens count at the cached-input rate. Checked against the runner: window total with r-0011 still unfinished = $16.29, PO's example.
- Alternatives: ignore cached (Ticket 3 estimate) — rejected by PO.

## R2 Where to compute
- Decision: in the server's runner client, using `/v1/models` which `fetchRunRows`/`fetchRunView` already load; rows/views carry `cost_usd` (number, cents) so server render and browser refresh share it.
- Alternatives: compute in the browser — would need the model catalogue in the browser; rejected.

## R3 The week
- Decision: runner's `GET /v1/quota` `window.starts_at` (inclusive) to `window.resets_at` (exclusive); a run belongs if `created_at` is in it (PO Q2, Q3). Fetched softly: failure → `spent_week_usd: null` → "Spent this week: —"; the list itself still works.
- Alternatives: calendar week / rolling 7 days — rejected by PO.

## R4 Summing
- Decision: sum the cent-rounded costs in integer cents, so the total always equals the sum of the costs shown. Unknown costs add nothing.

## R5 API shape
- Decision: `/api/runs` keeps `runs` and adds `spent_week_usd` (number or null); `/api/runs/<id>` `run` gains `cost_usd`. Backward compatible.
