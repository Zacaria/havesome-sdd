# Implementation Plan: A page per run

## Summary

Link listed runs to a detail page, fetch each run by ID, and use the ID returned by creation to navigate to that page.

## Technical Context

Use the existing Node HTTP server and static HTML, CSS, and JavaScript. The runner remains the source of run records. No new dependencies or storage are required.

## Constitution Check

The repository constitution is an unfilled template with no project-specific constraints.

## Project Structure

- `server.mjs` serves the detail page and proxies lookup and creation.
- `public/run-detail.html` and `public/run-detail.js` display run details and feedback.
- `public/runs.js` links to detail pages and `public/new-run.js` navigates there after creation.
- `public/styles.css` extends the existing styling.

## Verification

Check list navigation, direct access and reload, missing and unavailable runs, successful creation, and runner refusal.
