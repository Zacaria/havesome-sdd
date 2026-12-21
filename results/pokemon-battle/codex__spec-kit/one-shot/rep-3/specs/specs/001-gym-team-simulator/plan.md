# Implementation Plan — Gym Team Simulator

**Date** 2026-12-20  
**Spec** [Feature specification](spec.md)

## Summary

Build an offline team builder, live simulation view, and history browser backed by the supplied local catalog and battle simulator.

## Technical Context

- Node.js 22, browser JavaScript, HTML, and CSS. Runtime package dependencies are unnecessary.
- The simulator retains run snapshots and battle logs. The browser stores a draft locally.
- Verify with the local services and the installed Playwright browser tooling.
- Serve port 3000. Update active runs every second. Show up to 151 species, six team slots and the simulator's full run history.

## Constitution Check

The constitution is an unfilled template. No project-specific gates apply before research or after design.

## Project Structure

- `start.sh` starts the app.
- `server.mjs` serves the UI, curates the Pokémon catalog, and forwards simulation requests.
- `public/index.html`, `public/styles.css`, and `public/app.js` implement the responsive interface.
- [Research](research.md), [data model](data-model.md), [contract](contracts/web.md), and [quickstart](quickstart.md) define the integration.
