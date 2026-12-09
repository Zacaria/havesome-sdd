# Design

## Context

The repository starts with OpenSpec configuration and no application code. The frozen PokéAPI is available at localhost:8000 and serves both JSON and official artwork.

## Goals / Non-Goals

Serve the app without installing runtime dependencies. Use current snapshot typings and damage relations for the Kanto species roster. Keep team state in the browser.

## Decisions

- A small Node server serves HTML, CSS, and JavaScript and exposes a compact catalog built from Pokémon IDs 1–151 plus the snapshot type endpoint. An in-memory cache shares the result across requests and permits retries after a failed load.
- The server proxies local artwork through the app origin so a trainer can open the web app from another machine. The browser only requests assets from the app origin.
- Hash navigation exposes Pokédex, Type Chart, Compare, and Team Builder. The Pokédex starts with a team summary beside the catalog and provides an expanded roster view in Team Builder.
- Incoming type factors are multiplied per team member. The panel sorts positive counts descending and shows zero counts in an expandable full breakdown.

## Risks / Trade-offs

- A cold catalog load requires multiple snapshot requests. Bound concurrency and show progress feedback while it loads.
- Browser storage can be restricted. Keep roster editing available in memory for the active session.
