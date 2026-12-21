# Design

## Context

The repository starts with OpenSpec and no application code. PokéAPI and the simulator are provided locally. The simulator owns queue timing, results and history.

## Goals / Non-Goals

**Goals:** A responsive roster, team builder, live simulation page and run history that work offline.

**Non-Goals:** A custom battle engine or keeping records beyond simulator resets.

## Decisions

- Use Node's HTTP server and browser-native modules to avoid installation and external assets at runtime.
- Serve a same-origin gateway to the documented local services. Cache frozen Pokémon and move data and serve artwork supplied by PokéAPI.
- Keep the team draft in browser storage. Build simulator requests from the selected catalog data.
- Use linkable run and battle views and poll active simulations from the service. Derive progress from the response so simulator clock changes require no client clock adjustment.

## Risks / Trade-offs

- If an upstream service is unavailable, show its failure in the affected view and allow retrying.
- The simulator retains prior runs in memory. A simulator restart clears the history it provides.
