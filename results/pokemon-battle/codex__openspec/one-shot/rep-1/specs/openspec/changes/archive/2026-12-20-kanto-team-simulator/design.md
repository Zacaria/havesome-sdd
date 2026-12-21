# Design

## Context

The repository starts with OpenSpec configuration and two local services. The simulator owns battle calculations, scheduling, and simulation history.

## Goals / Non-Goals

**Goals**
- Make team settings, progress, and turn logs usable in an offline browser.
- Keep the interface synchronized with the simulator clock through status polling.

**Non-Goals**
- Accounts and remote services.
- Reimplementing simulator combat rules.

## Decisions

- Serve a static browser app and same-origin local-service endpoints from Node using its standard library.
- Read species, stats and move metadata from the frozen PokéAPI. Keep team order and selected move order. Save the draft locally in the browser.
- Offer an editable team name and battle count. Default to My team, 20 battles, level 50, and the first listed leader.
- Use simulator history as the source for past runs. Give simulations and battles direct browser links and fetch battle logs on selection.

## Risks / Trade-offs

- Simulator restart clears its in-memory history. History is available for the simulator's retention window.
- Local service failures need visible errors and a retry path. A simulation may finish between two polls, so render the received status directly.
