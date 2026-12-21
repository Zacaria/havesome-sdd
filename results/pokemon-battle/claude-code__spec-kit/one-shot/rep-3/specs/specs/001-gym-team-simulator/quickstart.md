# Quickstart / Validation

Prerequisites: PokéAPI copy on :8000, simulator on :8100 (`SIMULATOR_SPEED=10` makes runs fast).

1. `./start.sh` → server on http://localhost:3000; `curl localhost:3000/healthz` → `{"ok":true}`.
2. `curl localhost:3000/api/catalog | jq '.species|length'` → `151`; Pikachu has types `["electric"]`, HP 35; Clefairy has `["fairy"]`.
3. `npm test` → unit tests pass (formatting, event sentences, validation, payload building).
4. Browser: build a team (Pikachu: Thunderbolt, Quick Attack…), choose Misty, 20 battles, Start → simulation page shows queued → running with progress bar and battle rows appearing → done.
5. `curl -XPOST localhost:8100/_admin/advance -d '{"seconds":60}'` while running → page catches up within ~1 s.
6. Open a battle row → turn-by-turn sentences; no raw JSON.
7. History lists the simulation; reload `#/simulations/sim-1` → still shown. After `POST /_admin/reset`, the link shows "Simulation not found".
8. Start then Cancel → status cancelled, finished battles kept, Cancel button hidden.
