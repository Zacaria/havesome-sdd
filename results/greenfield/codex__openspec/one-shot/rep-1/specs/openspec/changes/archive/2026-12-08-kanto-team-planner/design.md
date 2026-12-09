# Design

## Context

The repository has OpenSpec but no application code. The local API serves Pokémon records, type damage relations, and artwork at port 8000.

## Goals / Non-Goals

**Goals**

- Provide four views for Pokédex browsing, type lookup, comparison, and team planning.
- Start from /app/start.sh and run on port 3000 with local data and assets.

**Non-Goals**

- Accounts, cloud sync, move sets, battle simulation, and historical type rules.

## Decisions

- Use a dependency-free Node HTTP server and browser JavaScript. Serve a compact same-origin dataset assembled from the local API, and proxy local artwork through the app.
- Use National Pokédex IDs 1–151 with current stats and typing from the frozen API. Use its standard type damage chart, including types introduced after Kanto.
- Keep the roster in browser storage. Rank weaknesses by how many members take more than neutral damage and show which members are affected.
- Use shared navigation across the four views and make team actions available from Pokémon details and the team view.

## Risks / Trade-offs

- If the local API is unavailable, show a retry action. If individual artwork is unavailable, retain a readable entry with a placeholder.
