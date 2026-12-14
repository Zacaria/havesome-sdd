# Data model

| Field | Source or rule |
| --- | --- |
| Left and right run | Ordered distinct run IDs from selection or URL |
| Configuration | Union of the own keys of both `config` objects |
| Score | `result.tests.passed / result.tests.total` for positive totals |
| Duration | `result.cost.duration_s` in seconds |
| Tokens | `result.cost.input_tokens`, `output_tokens`, and `cached_tokens` independently |
| Difference | Right minus left when both values are present |
