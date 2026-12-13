# Runner routes consumed — ticket 7 (see /opt/runner/API.md)
- No new route. `GET /v1/runs/{id}` field `result` is now read: `result.tests` (`{passed,total}` or null) and `result.cost.{input_tokens, output_tokens, duration_s}`.
Plus ticket 1–6 routes.
