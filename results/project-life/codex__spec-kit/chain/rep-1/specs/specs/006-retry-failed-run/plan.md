# Implementation Plan: Retry a Failed Run

## Summary

Forward retry requests to the runner's retry endpoint. Show the action and direct lineage on the existing detail page using runner records.

## Technical Context

Native Node.js HTTP server with a static HTML, CSS, and JavaScript frontend. The runner owns execution and persistence. Its retry endpoint checks eligibility and handles concurrent attempts.

## Constitution Check

The repository constitution is an unfilled template. The change follows the existing application structure and needs no dependency or storage changes.

## Project Structure

### Documentation (this feature)

Specification, research, data model, API contract, quickstart, and task list live in this feature directory.

### Source Code (repository root)

- `server.mjs` exposes the app retry endpoint.
- `public/run-detail.html` and `public/run-detail.js` expose Retry and relationship links.

## Complexity Tracking

No additional services or dependencies.
