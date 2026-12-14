# Design

## Context

The repository starts with OpenSpec and an independently running offline runner.

## Decisions

- Use Node.js built-ins to serve HTML and a local stylesheet. This keeps startup independent of package downloads and browser access to the runner port.
- Fetch the run list on each page request. Use the API's ordering and show the IDs from the run configuration so historical entries remain identifiable.
- Use a semantic table with a scrollable viewport on narrow screens. Status badges include text for every phase and terminal state.
- Bound runner requests with a timeout. Escape runner-provided values before rendering and show an actionable error if the request fails.
