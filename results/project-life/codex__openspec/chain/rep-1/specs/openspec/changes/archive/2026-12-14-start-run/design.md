# Design

## Context

The Node app renders run history on the server. The runner exposes separate case, harness, approach, and model catalogs, plus a JSON run creation endpoint.

## Goals / Non-Goals

**Goals:** Start a run from history and show the runner's refusal in the form.

**Non-Goals:** Changing the runner API or adding run management actions.

## Decisions

- Render the form at `/runs/new` using live runner catalogs. Show model and harness names so users can identify compatible choices. Use the runner as the authority for configuration validation.
- Submit the label and four IDs from the server with the runner's default protocol. Redirect to history with HTTP 303 when creation succeeds so a refresh fetches history.
- Preserve the submitted values and escape the runner's message when rendering a refusal. Distinguish a refusal from an unconfirmed submission when the runner cannot be reached.

## Risks / Trade-offs

The catalogs can change between display and submission. Runner validation still applies and its message is shown inline. Submissions are never automatically retried because a timeout may occur after creation.
