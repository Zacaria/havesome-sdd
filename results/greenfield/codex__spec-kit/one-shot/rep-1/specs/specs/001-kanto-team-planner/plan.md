# Implementation Plan — Kanto Team Planner

## Summary

Build a standalone trainer dashboard with a searchable Pokédex, Pokémon details, an interactive type guide, a two-entry comparison, and a persistent six-slot team. The team panel counts weaknesses across the current lineup.

## Technical Context

- Node.js 22 with built-in HTTP and fetch, serving static HTML, CSS, and browser modules.
- Frozen PokéAPI at localhost port 8000 supplies data and artwork. The app binds to port 3000.
- The browser stores team IDs locally. A server-side in-memory cache serves the fixed catalog.

## Constitution Check

The repository contains an uninstantiated constitution template. The plan follows the feature specification and offline startup constraint.

## Project Structure

- `start.sh` starts `server.mjs`.
- `server.mjs` serves the dashboard and adapts the frozen API.
- `public/index.html`, `public/styles.css`, and `public/app.js` implement the trainer dashboard.
- `public/matchups.mjs` implements defensive multiplier calculations.
