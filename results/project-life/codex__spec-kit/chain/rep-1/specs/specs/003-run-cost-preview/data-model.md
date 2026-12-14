# Data Model: Run cost preview

| Entity | Source fields | Units |
|--------|---------------|-------|
| Model | context_window | Tokens |
| Model | price.input_per_mtok, price.output_per_mtok, price.cached_input_per_mtok | USD per million tokens |
| Model | quota.pct_per_mtok | Percentage points of weekly quota per million tokens |
| Case | typical_tokens.input, typical_tokens.output | Tokens |
| Run estimate | Case counts and model rates | USD and percentage points of weekly quota |

Only finite, nonnegative numbers are used. Missing metadata is unavailable. Each estimate depends only on the inputs required for its own formula.
