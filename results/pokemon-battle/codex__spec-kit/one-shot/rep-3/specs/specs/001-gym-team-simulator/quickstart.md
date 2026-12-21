# Quickstart

1. Confirm the local PokéAPI and simulator are running on ports 8000 and 8100.
2. Run `/app/start.sh` and open `http://localhost:3000`.
3. Search the species catalog, add Pikachu, and choose Thunder Shock. Confirm Pikachu’s stats and the move’s type and power are visible.
4. Choose Brock, set the count to one, and run the simulation. On the run view, observe the completed count and outcome.
5. For a clock-jump check, advance the simulator with `curl -fsS -H 'Content-Type: application/json' -d '{"seconds":200}' http://localhost:8100/_admin/advance`.
6. Open Battle 1 and verify the opening matchup and ordered events. Refresh the browser, open History, and reopen the same run and battle.
