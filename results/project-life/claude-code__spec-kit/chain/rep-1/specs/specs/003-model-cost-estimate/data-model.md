# Data model: Ticket 3

From the runner catalogue (read-only, see /opt/runner/API.md):

- **Model**: `id`, `name`, `harness`, `status`, `context_window` (tokens), `price.input_per_mtok`, `price.output_per_mtok`, `price.cached_input_per_mtok` (USD per 1M tokens), `quota.pct_per_mtok` (pct points of the harness weekly quota per 1M input+output tokens).
- **Case**: `id`, `name`, `tests_total`, `typical_tokens.input`, `typical_tokens.output`.

Derived (not stored):

- **RunEstimate** = `{ usd, quotaPct }`
  - `usd = input/1e6 × input_per_mtok + output/1e6 × output_per_mtok`
  - `quotaPct = (input + output)/1e6 × pct_per_mtok`
  - cached tokens ignored; either value `null` when an input is missing.
  - Example: Bill splitter × Claude Sonnet → usd 0.39, quotaPct 0.148 → "$0.39", "0.15 %".

Embedded page data (`#catalogue-data` JSON): active models `{id, name, harness, status, context_window, price, quota}`, cases `{id, name, typical_tokens}`.
