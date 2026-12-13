# Research: Ticket 3

## Data source
- **Decision**: Use the catalogue already fetched for the page (`GET /v1/models` → `context_window`, `price`, `quota.pct_per_mtok`; `GET /v1/cases` → `typical_tokens`).
- **Rationale**: Everything needed is there; no extra round trip, no new route.
- **Alternatives**: `GET /v1/models/{id}` per selection — needless latency.

## Where to compute
- **Decision**: Pure functions in `public/estimate.js`, imported by the server render and the browser script.
- **Rationale**: Same pattern as `render.js`/`new-run.js`; works without JS; one tested implementation.

## Rounding
- **Decision**: Round half up to 2 decimals on a value pre-corrected for binary float error (`Math.round(Number((x * 100).toPrecision(12))) / 100`, so 0.215 → 0.22), then format with comma thousands (`toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})` applied to the rounded value).
- **Rationale**: `toFixed` alone rounds 0.145 → "0.14"; the PO wants 0.148 → "0.15 %".

## Context window
- **Decision**: ≥ 1,000,000 → `M`, else ≥ 1,000 → `K`, else plain; at most one decimal, trailing ".0" dropped, comma thousands ("200K tokens", "1M tokens").

## Quota comparison / blocking
- **Decision**: Not shown, not enforced (PO no preference; spec clarification). `GET /v1/quota` is not called.

## Missing data
- **Decision**: Any non-finite / missing number → "—"; estimate shows "—" for the affected value. No model selected → no Model/Estimate content; no case → Estimate shows nothing.
