# Quickstart / validation

Prereqs: PokéAPI stand-in on :8000, simulator on :8100 (optionally `SIMULATOR_SPEED=10`).

```bash
./start.sh                 # serves http://localhost:3000
npm test                   # unit tests (node --test tests/unit)
npm run test:integration   # needs app + stand-ins running
```

Scenarios:
1. Open `/` → search "pika" → add Pikachu → types Electric, 6 stats. Open moves → sorted by English name, red-blue only; add 4, fifth refused.
2. Name team, keep Battles 20, choose Brock → Start → redirected to `#/simulations/sim-N`; status goes queued → running → done (speed up with `curl -XPOST :8100/_admin/advance -d '{"seconds":60}'`).
3. Totals: wins+losses+draws = finished; open battle 1 → turn 1, Previous disabled; Next to last turn → Next disabled, outcome line shown.
4. `#/simulations` → heading "All simulations from the simulator, newest first." → open older simulation.
5. Stop the simulator → Start shows "simulator unreachable" message; draft kept after reload.
