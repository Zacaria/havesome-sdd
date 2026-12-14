# Design

## Context

The Node server renders run history and the creation form. The runner serves individual run records from `GET /v1/runs/{id}`, including `created_at` and a configuration with case, harness, approach, model, and protocol.

## Goals / Non-Goals

Provide a direct, server-rendered URL for each run and use it after creation. Cover the requested run metadata and configuration.

## Decisions

- Add `GET /runs/{id}` alongside the existing `/runs/new` route. Fetch the run record on each request so loading or refreshing displays the current status.
- Use a native link in each row with a clickable area covering the row. Preserve keyboard access and table semantics.
- Reuse the status display and render all returned configuration keys. Use the runner's timestamp with its time zone and provide navigation back to history.
- Read the new ID from the accepted creation response and use an HTTP 303 redirect to its detail URL.

## Risks / Trade-offs

The detail page depends on runner availability. An unknown ID returns HTTP 404. Other runner failures return a retryable error. If creation cannot be confirmed with a usable ID, retain the form's existing uncertain-submission handling.
