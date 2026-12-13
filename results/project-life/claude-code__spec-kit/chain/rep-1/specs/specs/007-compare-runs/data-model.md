# Data model: Compare two runs

## RunView (extended, server/runner.js)
New fields, from the runner's `result`:
- `tests`: `{ passed, total }` or `null` (no result, or failed run)
- `duration_s`: number or `null` (no result)
- `input_tokens`, `output_tokens`: number or `null` (no result)

## Comparison
- `a`, `b`: RunView (a = first column). Built from `/compare?a=&b=`; valid iff both are present, non-empty and different.

## ComparisonRow (public/compare.js `comparisonRows(a, b)`)
`{ caption, a, b, diff }`, all strings (already formatted); `diff` is `''` when not applicable.
Order: Label, Case, Harness, Approach, Model, Tests, Duration, Input tokens, Output tokens.
Rules: config rows → diff `''`; any side "—" → diff `''`.

## Selection (runs list)
- Set of ticked ids. "Compare" is enabled iff size = 2.
