# Implementation Plan: Follow a Run Live

## Summary

Render runner phase timing in the detail view. Refresh the detail every two seconds until the runner reports a terminal state, and refresh the list on the same cadence while open.

## Technical Context

Native browser JavaScript, HTML and CSS served by the existing Node HTTP server. The same-origin run endpoints expose phase data and disable caching. For active detail responses, the server includes optional clock headers when the local simulator supplies them. Validate with the local runner and controlled browser responses.

## Constitution Check

The repository constitution is an unfilled template. The design uses the existing runtime, endpoints and startup command.

## Project Structure

### Documentation (this feature)

Specification, research, data model, UI contract, quickstart and tasks are in this directory.

### Source Code (repository root)

- `public/run-detail.html`, `public/run-detail.js`, `public/styles.css` provide the timeline.
- `public/runs.js` refreshes the list.

## Complexity Tracking

No new dependencies, dashboard routes or persistence. The detail proxy reads the simulator clock with a bounded timeout and falls back to wall time.
