# Implementation Plan — Kanto Team Planner

## Summary

Build a Pokédex, team planner, type explorer, and comparison workspace.

## Technical Context

Node.js serves the interface, a cached normalized catalog, and artwork from the frozen local service. Browser modules handle search, team persistence, and defensive matchup calculations. CSS adapts the catalog and team panel to smaller screens.

## Constitution Check

The repository constitution is an unfilled template. No additional project gates apply before or after design.

## Project Structure

- `start.sh` starts the app on port 3000.
- `server.mjs` serves the interface and frozen API adapter.
- `public/` contains the UI, styles, and matchup logic.

## Design

See [research](research.md), [data model](data-model.md), [interface contract](contracts/ui.md), and [quickstart](quickstart.md).
