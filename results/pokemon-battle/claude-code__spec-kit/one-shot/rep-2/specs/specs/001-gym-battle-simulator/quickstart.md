# Quickstart: Gym Battle Team Tester

## Prerequisites
- PokéAPI stand-in on `http://localhost:8000/api/v2/`, simulator on `http://localhost:8100` (see `/opt/entrypoint.sh`).
- Node 22.

## Run
```sh
/app/start.sh            # serves http://localhost:3000
```
Env overrides: `PORT`, `POKEAPI_URL`, `SIMULATOR_URL`.

## Tests
```sh
cd /app && npm test                 # unit + API tests (node --test)
cd /app && npm run test:e2e         # Playwright (from /opt/e2e); starts the app on port 3123 and
                                    # moves the simulator clock with /_admin/advance (never resets it)
```

## Manual validation
1. Open `http://localhost:3000`. Search "pika", add Pikachu: Electric badge, stats HP 35 / Atk 55 / Def 40 / SpA 50 / SpD 50 / Spe 90, "Lv. 50".
2. Pick Thunderbolt + Quick Attack; check type and power shown. Try adding a 5th move → refused.
3. Add 6 Pokémon; a 7th is refused. Name the team, choose Brock, 20 battles, launch.
4. Simulation page shows Queued → Running with progress counting up; speed up with
   `curl -XPOST localhost:8100/_admin/advance -d '{"seconds":60}'` → Done, W+L+D = 20.
5. Open battle 1: turns listed with move/damage/faint sentences and final outcome.
6. Reload; go to History; open the simulation again. "Reuse team" refills the builder.
7. Launch another, cancel it while queued → Cancelled.
