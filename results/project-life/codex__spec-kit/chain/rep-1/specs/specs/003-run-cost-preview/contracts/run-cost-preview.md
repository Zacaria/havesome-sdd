# New run preview contract

The existing GET /api/run-options response supplies case and model metadata. The preview performs no writes and needs no additional endpoint.

- No model selected — Hide model details and estimates.
- Model selected — Display context window and per-million-token prices.
- Model and case selected — Also display cost in USD and percentage of weekly quota, each to two decimals. Identify the values as estimates.
- A required value is unavailable — Show Unavailable for the affected value.
- Harness, model, or case changes — Derive the preview again from the current selections.
