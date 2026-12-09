# Implementation Plan: Kanto Team Planner

## Summary

Provide a responsive catalog with a persistent team panel, dedicated team, type and comparison views, and Pokémon detail dialogs.

## Technical Context

Node.js 22, browser JavaScript modules, HTML and CSS. No package installation. The local frozen PokéAPI is the data source and the app listens on port 3000.

## Constitution Check

The repository constitution is an unfilled template. No adopted project constraints were identified before or after design.

## Project Structure

- `start.sh` launches `server.mjs`.
- `server.mjs` serves static files, normalizes data, and proxies local artwork.
- `public/index.html`, `public/styles.css`, `public/app.js` implement the user interface.
- `public/matchups.js` computes defending multipliers and team summaries.

## Phases

Research the snapshot and runtime. Define the data and interface contracts. Generate story tasks, then implement the team analysis, catalog, type explorer and comparison.
