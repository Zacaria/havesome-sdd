# Research: Run cost preview

## Catalog integration

**Decision** — Reuse the metadata already forwarded by GET /api/run-options.

**Rationale** — Live runner catalogs contain context_window, price, quota, and typical_tokens. A local calculation updates with the current selections and requires no further request.

**Alternative considered** — A dedicated estimate endpoint would duplicate data that the page already receives.

## Formatting

**Decision** — Use browser number formatting for grouped tokens, USD, and two-decimal estimates.

**Rationale** — This keeps units explicit and handles decimal halfway values such as USD 4.275.

**Alternative considered** — Direct toFixed formatting can round decimal halfway values down due to binary representation.
