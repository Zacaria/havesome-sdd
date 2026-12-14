# Research — Weekly Harness Quota

- Use the runner's weekly quota snapshot. The live endpoint returned a `window` with `starts_at` and `resets_at`, plus `harnesses` entries with `harness` and `used_pct`. A local usage ledger would duplicate the runner's accounting and could miss other consumers.
- Compute the estimated run percentage from the existing case token counts and the selected model's harness-specific rate. Share that calculation between browser and server so the existing estimate and guard use the same inputs.
- Read a fresh quota snapshot before forwarding a valid start. Serialize starts for each harness within the application process and count in-flight estimates in the projection because the runner only reports finished runs. Read the run list before quota to avoid omitting a run that finishes between reads.
- Fail closed when usage or the estimate is unavailable. The New run page provides a refresh action for quota lookup failures.
