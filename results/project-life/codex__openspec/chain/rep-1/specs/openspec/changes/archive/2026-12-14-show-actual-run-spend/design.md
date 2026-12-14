## Context

The runner reports actual token counts for finished runs and publishes USD model rates separately. It also exposes a quota window with start and reset timestamps.

## Goals

Use the runner's recorded data for both spending views, including historical model IDs and failed attempts.

## Decisions

- Use the unfiltered model catalog so historical runs on deprecated models can be priced. Load it once per history request and look up prices by model ID.
- Reuse the server-rendered polling regions so the cost and total appear as soon as the runner returns a finished result.
- Sum unrounded costs for runs created within the runner's start-inclusive, reset-exclusive window. Round only when formatting a dollar amount.

## Risks / Trade-offs

The runner publishes catalog prices rather than historical billing records. If pricing or quota data is unavailable, the run views remain usable and affected amounts show as unavailable.
