# Implementation Plan — Configurable harness quota warnings

**Feature** 009-quota-settings | **Date** 2026-12-14 | [Specification](spec.md)

## Summary

Add Settings to the existing run-control pages. Use the existing quota projection for new runs and retries and require confirmation when it exceeds the saved harness threshold.

## Technical Context

The app uses Node's HTTP server and browser JavaScript modules. The runner provides the catalog, usage, estimates, run details, and run creation. Store overrides locally on the application server without introducing dependencies.

## Constitution Check

The repository constitution is an unfilled template. No adopted gates apply before or after design.

## Project Structure

- `server.mjs` serves Settings and mediates run creation.
- `quota-settings.mjs` reads and atomically saves threshold overrides.
- `public/settings.html` and `public/settings.js` expose harness settings.
- `public/run-quota.js`, `public/new-run.js`, and `public/run-detail.js` show warnings and handle confirmation.
- [Research](research.md), [data model](data-model.md), [HTTP contract](contracts/quota.md), and [quickstart](quickstart.md) describe the design and verification.
