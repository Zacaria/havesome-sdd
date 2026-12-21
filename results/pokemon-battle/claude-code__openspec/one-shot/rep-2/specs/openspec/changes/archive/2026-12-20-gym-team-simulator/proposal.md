# Proposal

## Why

Pokémon trainers want to try out a team against a Kanto gym leader before they challenge them for real. A frozen PokéAPI (the 151 original Pokémon) and an offline battle simulator are already running locally, but nothing lets a trainer build a team, send it to the simulator, follow the run and read the results. This change adds a web app that does all of that, on port 3000.

## What Changes

- New web app in `/app`, started by `/app/start.sh` on port 3000. It works fully offline and talks only to the local PokéAPI (`http://localhost:8000/api/v2/`) and the simulator (`http://localhost:8100`).
- **Team builder.** The trainer builds a team of up to six different Pokémon from the 151 originals, all at level 50. Each Pokémon gets up to four different moves, picked from what it learns in Red/Blue. The builder shows official English names, each Pokémon's current types and six base stats, and each move's type, power and category (Physical, Special or Status). The team has a name ("Team name", default "My team", 20 characters at most). The team is saved in the browser and survives reloads.
- **Launching a simulation.** The trainer picks one of the eight gym leaders, in badge order and Brock by default, and sees that leader's team as names with levels. They choose how many battles to run (1–100, default 20) and send the team to the simulator.
- **Following a simulation** at `/simulations/<id>`. The page shows the status and a progress bar, and updates on its own at least every 2 seconds until the simulation is done or cancelled. A Cancel button is offered while the simulation is queued or running.
- **Results.** The page shows wins, losses and draws, and a row per finished battle (winner, turns, survivors, KOs). Each row links to that battle's replay.
- **Battle replay** at `/simulations/<id>/battles/<n>`. A field view shows both Pokémon on the field with artwork and HP bars, one turn at a time, with Previous turn and Next turn buttons. Under it is the ordered event log of the current turn.
- **Past simulations.** A list of every simulation the simulator holds, showing team name, leader, status, win rate once at least one battle has finished, and a link to the simulation page. The app keeps no copy of its own: the simulator is the source of truth.

## Capabilities

### New Capabilities
- `team-builder`: composing and saving the team (Pokémon, moves, team name), with types, stats and move details shown from PokéAPI.
- `simulation-run`: choosing a gym leader and a battle count, sending the team to the simulator, following progress live, cancelling, and reading the results of one simulation.
- `simulation-history`: listing past simulations and reopening any of them.
- `battle-replay`: replaying one battle turn by turn, with a field view and the event log.

### Modified Capabilities
- None (there are no existing specs).

## Impact

- New code under `/app`: `start.sh`, a small Node.js HTTP server with no dependencies (static files, a same-origin proxy to PokéAPI and the simulator, a cached Pokémon/move catalog), and a browser single-page app.
- It depends at runtime on the local PokéAPI and simulator services, and on nothing on the internet.
- It adds a test suite: Node's built-in test runner for logic, and Playwright from `/opt/e2e` for end-to-end checks.
