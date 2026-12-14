# Data Model

| Entity | Fields and rules |
| --- | --- |
| Run | config.harness, config.model, created_at, status, failure.phase, phases, result.cost |
| Usage | input_tokens, output_tokens, cached_tokens multiplied by matching model rates and divided by 1,000,000 |
| Model | harness and id identify the model. price contains input_per_mtok, output_per_mtok, cached_input_per_mtok |
| Quota window | starts_at is inclusive and resets_at is exclusive |
| Spending | Known finite nonnegative USD amount or unavailable. Weekly spending also reports whether any eligible cost is unavailable |
