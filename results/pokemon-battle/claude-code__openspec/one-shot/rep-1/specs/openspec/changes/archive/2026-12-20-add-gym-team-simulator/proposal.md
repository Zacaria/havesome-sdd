# Proposal

## Why

Trainers want to know whether a team can beat a Kanto gym leader before they actually challenge them. A battle simulator (`http://localhost:8100`) and a frozen PokéAPI (`http://localhost:8000/api/v2/`) already exist offline, but trainers have no app to build a team, send it to the simulator, follow the run and read the results.

## What Changes

- New web app in `/app`, started by `/app/start.sh` on port 3000, that works fully offline against the two local services.
- Team builder (`/`): search the 151 original Pokémon by English name or Pokédex number, add up to six (no duplicates), and see each one's artwork, types and base stats. Pick up to four Red/Blue moves for each, seeing their type, power and category. Remove and reorder members. Name the team, pick a gym leader (whose team is shown) and a number of battles (1–100). The team is kept in the browser.
- Start a simulation: the app sends the enriched team (level 50, types, base stats, move data) to the simulator, then opens `/simulations/<id>`.
- Simulation page: live status (`Queued`, `Running 7/20`, `Done`, `Cancelled`), a progress bar, the score and win rate, a verdict once done, an MVP line, and finished battles listed as they complete. Running or queued simulations can be cancelled.
- Past simulations (`/simulations`): every simulation the simulator still holds, newest first.
- Battle replay (`/simulations/<id>/battles/<n>`): steps through the battle one turn at a time, with a field showing both Pokémon (artwork, name, HP bar, `HP x/y`) and the turn's events in fixed English wording.
- Global rules: navigation on every page, display names only (never slugs), `#025` numbers, coloured type chips, whole-number percentages, and layouts that work at 390px wide.

Out of scope: accounts or login, storing simulations in the app (the simulator is the only store), editing past simulations, languages other than English.

## Capabilities

### New Capabilities
- `app-shell`: navigation, routing, and the shared display and formatting rules (names, numbers, type chips, percentages, mobile width) used on every page.
- `team-builder`: composing a team of up to six Pokémon with up to four moves each, choosing the opponent and the number of battles, keeping the draft in the browser, and starting a simulation.
- `simulation-run`: the page for one simulation: live status and progress, score, verdict, MVP, battle list, cancel, and not-found handling.
- `simulation-history`: the list of past simulations.
- `battle-replay`: the turn-by-turn replay of one battle, with the field, HP and the wording of the event log.

### Modified Capabilities
- None (no existing specs).

## Impact

- New code: a Node.js (v22, no third-party dependencies) HTTP server that serves the single-page front end and proxies PokéAPI and the simulator, plus the front end itself (HTML/CSS/ES modules).
- Depends at runtime on PokéAPI at `http://localhost:8000` and the simulator at `http://localhost:8100` (both URLs can be overridden with environment variables).
- No data is stored on the server. The browser keeps only the draft team in `localStorage`.
