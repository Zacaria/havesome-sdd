## Context

The web app renders run details on the server and refreshes the status and timeline until the run reaches a terminal state. The runner holds the configuration, attempt number, and links between attempts.

## Goals / Non-Goals

- Start and open the next attempt in one action.
- Make the predecessor and successor discoverable from run details.

## Decisions

- Put the Retry POST form in the live content so it appears when a run fails during polling.
- Forward the source ID to the runner's retry endpoint. The runner copies the label and configuration and records both links. Use a 303 redirect to open the returned run.
- On an already-retried conflict, read the source record and redirect to its successor. For other errors, show a message and a source link.
- Render the runner's predecessor and successor IDs as links, including when a failed retry has a retry of its own.

## Risks / Trade-offs

- If the runner accepts a retry but the response is lost, the app cannot confirm creation. Returning to the source page lets the operator inspect its current state before retrying.
