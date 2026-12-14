# Implementation Plan: Compare two runs

## Summary

Add two-run selection to All runs and a shareable comparison view. Fetch both run details through the existing proxy and display configuration changes and metric differences.

## Technical Context

Native browser modules, HTML and CSS served by the existing Node.js HTTP server. The runner provides detailed run records. Validate against seeded runner records in Chromium.

## Constitution Check

The repository constitution is an unfilled template. The design uses the existing app structure and run detail contract.

## Project Structure

- `public/index.html` and `public/runs.js` own list selection.
- `public/compare-runs.html` and `public/compare-runs.js` own the comparison.
- `public/styles.css` styles selection and comparison.
- `server.mjs` serves the new page and module.
