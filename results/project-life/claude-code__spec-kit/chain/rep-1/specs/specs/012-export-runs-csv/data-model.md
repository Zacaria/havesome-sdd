# Data Model: Export finished runs as CSV

## ExportRow (one CSV line, from a raw runner run + model catalogue)

| Column | Source | Rule |
|---|---|---|
| id | `run.id` | text |
| label | `run.label` | text, RFC 4180 quoting |
| case | `run.config.case` | runner id |
| harness | `run.config.harness` | runner id |
| approach | `run.config.approach` | runner id |
| model | `run.config.model` | runner id |
| status | `run.status` | `done` or `failed` |
| tests_passed | `run.result.tests.passed` | empty for failed runs or when unknown |
| tests_total | `run.result.tests.total` | empty for failed runs or when unknown |
| input_tokens | `run.result.cost.input_tokens` | raw number, empty if unknown |
| output_tokens | `run.result.cost.output_tokens` | raw number, empty if unknown |
| cached_tokens | `run.result.cost.cached_tokens` | raw number, empty if unknown |
| duration_s | `run.result.cost.duration_s` | raw number, empty if unknown |
| cost_usd | `runCostExact(result.cost, model.price)` | `roundHalfUp(x,4).toFixed(4)`, empty when null |

Missing, null or non-finite values become empty cells. Text null/undefined becomes empty.

## Selection & order
Only runs where `status ∈ {done, failed}`, sorted newest `created_at` first (stable).
