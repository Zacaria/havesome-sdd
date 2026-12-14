# Design

## Context

The server loads model and case catalogs for the New run form. Models provide `context_window`, `price`, and `quota`. Cases provide `typical_tokens`.

## Goals / Non-Goals

**Goals** include showing model details and updating the estimate immediately as selections change.

**Non-Goals** include changes to runner contracts and predicting cache hits.

## Decisions

- Pass numeric catalog fields through the relevant selector options and use a local browser script to update the preview on load and on selection changes, including when a rejected submission restores the form.
- Compute USD as (typical input × input rate + typical output × output rate) ÷ 1,000,000. Display the cached-input rate as model information. Typical input is priced at the standard rate because case data has no cache breakdown.
- Compute weekly quota percentage as (typical input + typical output) × quota percentage points per million ÷ 1,000,000.

## Risks / Trade-offs

Typical token counts yield an estimate. Label both figures as estimates and show unavailable values when the catalog lacks the necessary data.
