# Research — Kanto Team Planner

## Runtime

**Decision** Use the installed Node.js runtime and browser modules.
**Rationale** The catalog is small and the existing runtime provides HTTP, fetch, and file serving primitives.
**Alternatives considered** A framework with installed packages would add setup and build dependencies.

## Data and assets

**Decision** Read Pokémon IDs 1–151, enumerate supported types from the type list, and serve the available official art through the app origin.
**Rationale** Local probes confirmed Pokémon data, 18 types, and official art served under the local media path. The app origin gives the browser a single offline endpoint.
**Alternatives considered** Public image URLs and separately maintained matchup tables introduce external dependencies or data drift.
