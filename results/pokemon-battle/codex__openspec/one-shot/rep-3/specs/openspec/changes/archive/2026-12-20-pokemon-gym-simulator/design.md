# Design

## Context

The repository starts with OpenSpec configuration and no app. PokéAPI and the simulator run as separate local services. The simulator owns the queue, battle rules, clock, and retained results.

## Goals / Non-Goals

Keep startup self-contained on port 3000 and keep the simulator authoritative. Scope history to the service's retained records. Account management and offline duplication of the simulator's storage are outside this change.

## Decisions

- Serve static HTML, CSS, and JavaScript with a Node HTTP server and proxy app requests to the two fixed localhost services. This supports browsers outside the service container and avoids build-time and runtime package downloads.
- Use numeric Pokémon IDs for the roster boundary and the frozen species learnset for move eligibility. Use level 50, a default team name, and a default of 20 battles. Trainers can edit the team name and batch count.
- Use local storage for the draft and a URL for each simulation. Poll according to the response status so changes to the simulator clock appear on the next refresh.
- Load battle logs when selected. Keep history derived from the simulator, whose records last until its reset or restart.

## Risks / Trade-offs

- Independent service errors can interrupt a request. Display errors and let trainers retry while their draft remains available.
- Parallel PokéAPI requests for large move lists can be expensive. Cache details and load visible move pages in batches.

## Migration Plan

Run `/app/start.sh` with the local dependencies available. No database migration is needed.
