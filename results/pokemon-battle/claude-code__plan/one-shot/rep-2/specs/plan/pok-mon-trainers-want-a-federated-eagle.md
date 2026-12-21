# Plan: Gym-leader team tester (draft — pending PO answers)

## Context
Trainers build a team (≤6 of the 151 Kanto Pokémon, ≤4 moves each, seeing types/stats and move type/power),
send it to the local battle simulator (`localhost:8100`, `/opt/simulator/API.md`) against one of the 8 gym
leaders, watch progress live, then read results (W/L/D + per-battle turn-by-turn log). Past simulations must
stay reachable. `/app` is empty (only a scaffold commit). Everything is offline.

## Findings
- Runtimes: Node 22.20, Python 3.12; no internet → **no npm dependencies**.
- PokéAPI (`localhost:8000/api/v2/`): `pokemon` count 151; each pokemon has `types`, `stats` (modern 6 stats),
  `moves` (learnsets, red-blue version groups), local sprite at `/media/sprites/pokemon/<id>.png`.
  `move/<name>` gives `power`, `accuracy`, `type.name`, `damage_class.name` (163 moves total).
- Simulator: `GET /v1/opponents`, `POST /v1/simulations`, `GET /v1/simulations[/id]`, `/cancel`,
  `/battles/<n>`; keeps data **in memory only**; `_admin/reset` wipes it and restarts ids at `sim-1`.
  Its clock can be sped up / advanced, so the UI must rely on simulator status, not wall-clock timing.

## Architecture
- `/app/server.js` — plain Node `http` server on port 3000:
  - serves static SPA from `/app/public/`
  - `/api/*` proxies to PokéAPI (cached in memory + on disk in `/app/data/cache/`) and simulator
  - persists every simulation the app creates (request body + latest snapshot + fetched battle logs) in
    `/app/data/simulations.json` (or `node:sqlite`), so history survives simulator restarts/resets; keyed by
    a local id, not the simulator's `sim-N` (which is reused after reset).
  - background poller refreshes non-terminal simulations; once `done`/`cancelled`, fetches all battle logs and stores them.
- `/app/public/` — vanilla JS SPA (hash routing): Team builder, Simulation (live), History.
- `/app/start.sh` — `exec node /app/server.js` (PORT=3000).

## Screens
1. **Team builder**: searchable list of 151 (sprite, #, name, types); selected slot shows types + 6 base stats
   bars + move picker (learnable moves with type, power, accuracy, class). Team name, gym leader picker
   (with their team shown), battle count. Client-side validation mirroring simulator 422 codes; server 422 messages shown per field.
2. **Simulation view**: status (queued/running/done/cancelled), progress bar, live W/L/D tally and battle
   list growing (poll every ~1s), cancel button. Click a battle → turn-by-turn log rendered from events
   (move, miss, crit, effectiveness, damage with HP bars, faint, switch, end).
3. **History**: all past simulations newest first, with opponent, team, status, score; click to reopen.

## Verification
- `./start.sh`, then: build a team, run vs Brock, use `POST :8100/_admin/advance` to finish, check results
  and logs; reload page / restart app / `_admin/reset` simulator → past sim still viewable.
- Error cases: duplicate species, 0 moves, invalid team name → clear messages.

## Open questions (sent to PO)
See turn message.
