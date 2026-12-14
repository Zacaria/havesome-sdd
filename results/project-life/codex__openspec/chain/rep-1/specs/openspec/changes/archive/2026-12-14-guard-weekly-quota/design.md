# Design

## Context

The New run form loads catalogs from the runner and previews estimated quota from typical case tokens and the model's quota rate. The runner's GET /v1/quota endpoint supplies weekly usage in percentage points keyed by harness ID.

## Goals / Non-Goals

Show usage on harness selection and enforce the 90% cap for New run. Retry and runner-side quota accounting are outside this change.

## Decisions

- Render the latest usage with the harness options. Recompute the decision when harness, case, or model changes.
- Use total typical tokens divided by one million times the model quota rate. Compare the sum in percentage points before display formatting.
- Fetch fresh usage and catalogs for each submission. Serialize the quota lookup and creation within this app instance so overlapping New run requests check usage in order.
- Block when usage or estimate inputs are unavailable. A missing dollar price alone does not affect quota admission.

## Risks / Trade-offs

The app relies on the runner for usage accounting. Checks across separate app instances or other clients require runner-side coordination.
