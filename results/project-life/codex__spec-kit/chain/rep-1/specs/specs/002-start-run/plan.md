# Implementation Plan: Start a run

## Summary

Extend Run control with a dedicated form that reads runner choices and starts
runs through the app proxy. Reuse the existing list on success.

## Technical Context

- Node.js HTTP server with static HTML, CSS, and browser modules.
- Catalog and persistence live in the runner. No new dependencies or storage.
- Verification covers browser behavior and request forwarding using a runner fixture.

## Constitution Check

The repository constitution is an unfilled template with no project-specific
gates. The design keeps the existing stack and runner boundary.

## Project Structure

- `server.mjs` serves the form and relays catalog and start requests.
- `public/index.html` links to the form.
- `public/new-run.html`, `public/new-run.js`, and `public/styles.css`
  render and manage the form.

## Design

See [research](research.md), [data model](data-model.md),
[interface contract](contracts/start-run.md), and [verification guide](quickstart.md).
