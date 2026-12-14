# Research

- Use the existing run responses. The live runner includes results and phase history in both the list and detail records. Additional detail requests per row would duplicate available data.
- Use authoritative quota boundaries from the runner. The live quota window has starts_at and resets_at in UTC. Count from the start inclusive until the reset exclusive so adjacent periods share no runs.
- Use the model catalog keyed by model and harness, as in quota estimation. Dedicated read-only proxies avoid dependencies on unrelated catalogs and quota projection.
- Sum known unrounded values, and mark the summary partial when a run inside the window lacks a computable cost.
