# Plan (DRAFT — pending PO answers): Gym-leader team tester

## Context
Trainers build a team (≤6 of the 151 Kanto Pokémon, ≤4 moves each, seeing types/stats and move type/power), run it through the battle simulator (`localhost:8100`, `/opt/simulator/API.md`) against a gym leader, watch progress live, read results (wins + per-battle turn-by-turn log), and revisit past simulations. `/app` is empty (scaffold commit only). No internet: no npm installs possible → zero-dependency stack.

## Findings
- Node 22 available, `node:sqlite` works; no npm registry access.
- PokéAPI stand-in: 151 pokemon, 163 moves (Gen 1 set), 18 types; pokemon have `types`, `past_types`, `stats`, `past_stats`, `moves[]` (version_group red-blue), sprites served at `localhost:8000/media/...`.
- Simulator: 8 opponents (levels 52–62), FIFO queue, 4 s start + 2 s/battle, results grow while running, cancel route, battle logs per n; **all in memory until restart**, ids reset to `sim-1` on reset.

## Approach
- `/app/server.mjs` (plain `node:http`): serves static SPA from `/app/public`, proxies `/api/pokeapi/*` → :8000 and `/api/sim/*` → :8100 (browser only ever talks to :3000; sprites proxied too), caches PokéAPI responses on disk/in memory.
- Persistence in `/app/data/app.db` (`node:sqlite`): store each simulation we create (request payload, latest snapshot, fetched battle logs) so past simulations survive simulator restarts/resets; key by our own UUID + simulator id + created_at to avoid `sim-1` collisions after reset.
- Background poller in server: while any stored sim is queued/running, poll simulator (~500 ms), update snapshot, fetch each newly finished battle log and store it.
- SPA (vanilla JS, hash routing): Team builder → Opponent pick + launch → Live simulation view (status, progress bar, growing results, cancel) → Results (W/L/D, battles table, battle detail with turn-by-turn log & HP bars) → History list.
- `/app/start.sh`: `exec node --no-warnings /app/server.mjs` on PORT=3000.

## Verification
- Run start.sh; build team in browser; launch vs Brock; use `POST :8100/_admin/advance` to finish fast; check results/logs; restart simulator/app (`/_admin/reset`) and confirm history still shows past sims.
