## Context

The server renders run history and detail from the runner. History polls for fresh markup and replaces its table when data changes. The runner reports test counts and resource usage in each run's result.

## Goals / Non-Goals

**Goals**

- Select two runs from history and share a link that opens the same ordered pair.
- Compare configuration and available metrics, including results from runs that failed or are still active.

## Decisions

- A GET form submits two checked run IDs to `/compare?run=left&run=right` in history order. Preserve selection and focus by ID when polling replaces the table. Validate distinct IDs on the server.
- Fetch both details in parallel. Render the union of configuration keys with match indicators and link each column heading to the original run.
- Calculate score from tests passed divided by total and express its delta in percentage points. Use reported duration in seconds and separate input, output, and cached token counts. All numeric differences are right minus left.
- Use an explicit unavailable marker for absent metrics and their differences, preserving actual zeroes. The shared link resolves to current runner data on each visit.

## Risks / Trade-offs

- A shared link depends on both runs remaining accessible through the runner. Show a clear error for a missing run or unavailable runner.
