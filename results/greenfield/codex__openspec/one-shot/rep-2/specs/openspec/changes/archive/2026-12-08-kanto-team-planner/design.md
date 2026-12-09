# Design

## Context

The repository has OpenSpec scaffolding and no application code. The local API provides Pokémon data, standard type relations and official artwork.

## Goals / Non-Goals

**Goals**

- Provide a responsive Pokédex with team controls beside the catalog on wide displays.
- Keep the data and artwork on local origins.

**Non-Goals**

- Accounts, cloud saves and battle simulation.

## Decisions

- Use a dependency-free Node HTTP server and browser modules. The server fetches and caches a reduced catalog and proxies artwork through the app origin.
- Apply current type relations from the snapshot to original species. Kanto limits the catalog, while the API determines typing and damage rules.
- Store up to six unique Pokédex IDs in browser storage. Calculate the damage product for each attacking type and each roster member, then sort by vulnerable member count.

## Risks / Trade-offs

- If the API is unavailable, show a retry action. If artwork is missing, keep the textual record usable.
- Browser storage ties the roster to the browser and app origin.
