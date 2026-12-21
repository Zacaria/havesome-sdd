# Design

## Context

See proposal.md for the motivation. Constraints that shape the approach:

- No package registry is reachable (npm cannot install) and there is no internet when the app runs. Node.js 22 is installed.
- The PokéAPI copy (`http://localhost:8000/api/v2/`) has the 151 originals under `pokemon/` and `pokemon-species/`, and 163 moves under `move/`. A `pokemon` record has `types`, `stats`, `moves[].version_group_details[]` (only `red-blue` in this copy) and `sprites.front_default`, an absolute URL on `localhost:8000/media/...`. English names are in `pokemon-species/<id>.names` and `move/<name>.names`.
- The simulator (`http://localhost:8100`, `/opt/simulator/API.md`) keeps simulations in memory, sends CORS headers, runs one simulation at a time on its own clock, and can be sped up or moved forward. Opponent moves are only slugs plus data, with no English names.

## Goals / Non-Goals

**Goals:**
- Zero-dependency app: a plain Node server plus a static single-page front end written in vanilla JavaScript.
- A single origin (port 3000) for the browser, so the app works whatever host the browser reaches it on.

**Non-Goals:**
- Storing simulations on the server, accounts, saved team libraries, internationalisation.
- Recomputing battles: the app only displays what the simulator returns.

## Decisions

### 1. Node `http` server with same-origin proxies
`server/server.mjs` serves `public/` and proxies:
- `/sim/*` → `http://localhost:8100/*` (method, body and status passed through as they are).
- `/pokeapi/media/*` → `http://localhost:8000/media/*` (sprites).
- `/api/catalog` → a catalog that the server builds once (see 2) and keeps in memory.

Any other GET path without a file extension serves `index.html` (SPA fallback for deep links).
*Alternative:* the browser calls both services directly. That was rejected because it depends on the browser being able to reach `localhost:8000/8100`, and the sprite URLs would still need rewriting. Base URLs can be overridden with `POKEAPI_URL`, `SIMULATOR_URL` and `PORT`.

### 2. Server-built catalog
At the first `/api/catalog` request (and in the background at startup), the server fetches the `pokemon` list, then for each of the 151 the `pokemon/<id>` and `pokemon-species/<id>` records, and every move in the 151 learnsets (20 requests at a time). It returns one JSON:
```
{ pokemon: [{id, name, displayName, types[], stats{hp,...}, sprite:"/pokeapi/media/...", moves:[moveName...]}],
  moves: { name: {name, displayName, type, power, accuracy, damage_class} } }
```
`moves` per Pokémon is the de-duplicated set of moves with a `red-blue` version group detail; the browser sorts them by `displayName`. The catalog is cached in memory, and a failed build is not cached, so a retry works. The `moves` map also gives English names for opponent moves in replays (names not found fall back to a title-cased slug).
*Alternative:* the browser makes about 450 requests itself. That was rejected as slow and repeated on every load.

### 3. Front end: hash-free History API router, vanilla modules
Routes: `/` (team builder and launch form), `/simulations` (history), `/simulations/:id` (progress and results), `/simulations/:id/battles/:n` (replay). Plain ES modules in `public/js/`, rendering through small DOM helper functions, with no build step. Text is always set through `textContent` (no HTML injection from team names).

### 4. Team persistence
`localStorage["pokemon-team-tester.team"] = {name, members:[{species, displayName, types, stats, sprite, moves:[{name, displayName, type, power, accuracy, damage_class}]}]}`. Full data is stored so the team still shows when PokéAPI is down. It is written on every change and validated on load (bad JSON → default team).

### 5. Building the simulator payload
The payload is built from the stored member data: `{species, level:50, types, stats, moves:[{name,type,power,accuracy,damage_class}]}`, together with `team.name` (trimmed), `opponent` and `battles`. Simulator 422 errors are mapped to sentences using `error` and `field` (for example `team.members[2]` → the third Pokémon's name).

### 6. Polling
The simulation page polls `GET /sim/v1/simulations/:id` every 1 s while the status is `queued` or `running`, and stops when it is `done` or `cancelled`. Polling is based on real time, so speeding up or advancing the simulator's clock only makes changes appear sooner. Each poll re-renders from the returned object, so nothing accumulates locally. The history polls `GET /sim/v1/simulations` every 1.5 s while any row is active. Timers are cleared on navigation.

### 7. Replay reconstruction
The page fetches `GET /sim/v1/simulations/:id/battles/:n` and the simulation (for the team name, the leader and the sprites via the catalog). Field state for position k is computed by folding the events of turns 1..k from `start`: `damage` updates the HP of the Pokémon on its side, `faint` sets 0 and marks it fainted, and `switch` replaces the side's active Pokémon. Sprites are looked up in the catalog by species (the opponents are all among the 151). Event lines (side "team" is labelled with the team name, side "opponent" with "the opposing" / the leader's name):
- move: "Pikachu used Thunder Shock." · miss: "Pikachu's attack missed!" · nothing: "But nothing happened." · no_effect: "It doesn't affect the opposing Geodude." · crit: "A critical hit!" · effectiveness ≥2: "It's super effective! (×2)", <1: "It's not very effective… (×0.5)" · damage: "The opposing Geodude lost 20 HP (87/107 left)." · faint: "… fainted!" · switch: "Brock sent out Onix." / "My team sent out Pikachu." · end: "My team won!" / "Brock won!" / "It's a draw."

### 8. Styling
A single CSS file, mobile-first, using CSS grid and flex with `minmax(0,1fr)`, `overflow-wrap:anywhere`, and tables replaced by stacked cards under 600 px. Type badges are coloured per type. HP bars are green above 50%, yellow above 20%, red below that.

## Risks / Trade-offs

- [Catalog build takes a few seconds at first start] → it is started in the background at boot, and the UI shows "Loading Pokémon data…".
- [Simulator restart loses history] → accepted by the PO; the history and simulation pages handle 404 and an empty list cleanly.
- [Cancel races with completion (409)] → after any cancel response, re-fetch and show the real status.
- [Polling load] → one small request per second for each open page, which is negligible locally.

## Migration Plan

New app, nothing to migrate. Deploy by running `/app/start.sh`. Roll back by stopping it.
