## Context

The Node server renders run history from the runner's newest-first list. Results carry test counts and usage metrics, and the existing run cost calculation uses model catalog prices.

## Goals / Non-Goals

**Goals:** Download a spreadsheet-ready snapshot of finished runs from the history page.

**Non-Goals:** Changes to the runner API or the comparison workflow.

## Decisions

- Add a history heading action pointing at a same-origin download endpoint. A fresh runner request captures the latest results and retains runner order.
- Use the existing cost calculation and serialize the result to four decimal places. Leave unavailable cells empty.
- Serialize the fixed header and result rows as UTF-8 with CRLF record boundaries and standard CSV quoting. Return a header-only file for empty results.

## Risks / Trade-offs

- If model pricing is unavailable, the CSV still includes the run and its recorded metrics. Its cost cell is empty.
