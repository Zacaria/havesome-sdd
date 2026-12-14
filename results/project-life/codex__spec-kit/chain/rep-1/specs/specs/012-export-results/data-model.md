# Data Model

| CSV fields | Run snapshot values |
|---|---|
| id, label, status | Top-level run values. Status uses the stored `done` or `failed` code. |
| case, harness, approach, model | Matching fields from `config`. |
| tests_passed, tests_total | `result.tests.passed` and `result.tests.total` for Done runs. Empty for Failed runs. |
| input_tokens, output_tokens, cached_tokens, duration_s | Matching fields from `result.cost` when present. |
| cost_usd | Cost computed by the same logic used for the runs list. Four decimal places when available. |

Missing fields produce empty cells. Zero values remain numeric. A successful refresh replaces the previous snapshot, including when a run transitions from an active status to a terminal status.
