# Proposal

## Why

Trainers want to know whether a team can beat a gym leader before they challenge one. A battle simulator and a frozen copy of PokéAPI already run locally, but nothing ties them together: there is no way to build a team from real Pokémon data, send it to the simulator, follow the run and read the outcome.

## What Changes

- New web app served on port 3000 by `/app/start.sh`. It works fully offline, against the local PokéAPI (`http://localhost:8000/api/v2/`) and the local simulator (`http://localhost:8100`).
- Team builder: up to six different Pokémon chosen from the 151 originals, each always at level 50. Each one shows its sprite, its types and its six base stats as PokéAPI gives them today. Each gets one to four different moves taken from its Red/Blue learnset, and each move shows its type, category, power and accuracy. The trainer names the team ("Team name", default "My team", 20 characters at most). The team is kept in the browser and survives a reload.
- Simulation launch: the trainer picks a gym leader, sees that leader's team (for example "Geodude Lv. 52") and picks a number of battles (1 to 100, default 20), then sends the team to the simulator. Errors from the simulator are shown in plain language.
- Live simulation page: the status (Queued / Running 7/20 / Done / Cancelled) and a progress bar update on their own at least every 2 seconds. The score appears after the first finished battle, and a row is added for each battle as it finishes. A Cancel button is available while the simulation is queued or running.
- Battle replay: the field with both active Pokémon and their HP bars, Previous turn / Next turn buttons, and a turn-by-turn text log.
- History: every simulation the simulator knows, newest first, each linking to its page.

## Capabilities

### New Capabilities

- `team-builder`: composing and keeping the current team: picking species, choosing moves, the team name, and showing Pokémon and move data.
- `simulation-launch`: choosing an opponent and a battle count, previewing the leader's team, and submitting the team to the simulator.
- `simulation-progress`: the page for one simulation: live status, progress, score, rows for finished battles, and cancelling.
- `battle-replay`: stepping turn by turn through one finished battle, with the field, HP bars and the text log.
- `simulation-history`: the list of past simulations and coming back to any of them.
- `app-shell`: how the app is started and served, its navigation, offline operation, and the responsive layout (desktop down to 390 px wide).

### Modified Capabilities

(none)

## Impact

- New code in `/app`: `start.sh`, a small Node.js server with no dependencies (Node 22 is installed and there is no package registry), and a static front end.
- Depends on the local PokéAPI (the `pokemon`, `pokemon-species` and `move` endpoints, and sprite media) and on the simulator API described in `/opt/simulator/API.md`.
- The app stores no simulations of its own; history lasts as long as the simulator keeps it in memory. The only thing kept in the browser is the current team.
- No accounts, no login, English only.
