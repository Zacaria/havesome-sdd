# Data model — Ticket 10

## RunRow (list) — new field
- `cost_usd`: number (dollars, rounded to the cent) or `null` when unknown (no result, model unknown, price missing).

## RunView (run page) — new field
- `cost_usd`: same as above.

## RunList (new, `/api/runs` body and list page input)
- `runs`: RunRow[] (newest first, as before)
- `spent_week_usd`: number (sum of the `cost_usd` of runs with `window.starts_at ≤ created_at < window.resets_at`, unknown costs skipped; 0 when none) or `null` when the quota window is unavailable/invalid.

## Rules
- Price source: `/v1/models[].price.{input_per_mtok, output_per_mtok, cached_input_per_mtok}` of `run.config.model`.
- Tokens: `run.result.cost.{input_tokens, output_tokens, cached_tokens}`.
- Formatting: `formatUsd` ("$1,234.50", "—" for null).
