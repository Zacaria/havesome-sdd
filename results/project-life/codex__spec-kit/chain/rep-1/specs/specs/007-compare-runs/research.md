# Research

- **Decision** — Reuse both run detail requests in parallel. The list is already refreshed periodically, while the detail records contain the results needed for comparison.
- **Decision** — Encode both IDs in URL query parameters. Opening the link requires only the existing run records.
- **Decision** — Show the test fraction and percentage with a percentage-point difference. Compare runner-recorded duration in seconds and input, output, and cached tokens separately. Seeded runs include different test totals and failed runs with partial results.
