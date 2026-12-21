# Contract: UI routes and key elements

| Route | Screen | Key content (stable `data-testid`) |
|---|---|---|
| `#/` | Team builder | `pokemon-search`, `pokemon-list` items `pokemon-option-<slug>`, team slots `team-member-<slug>` with types, stats, `Lv. 50`, move picker `move-option-<slug>` (type, power, accuracy, category), `team-name`, `opponent-select` + leader team preview, `battles-input`, `launch-button`, `form-errors` |
| `#/simulations` | History | rows `simulation-row-<id>`: team name, leader, created date, status, W/L/D |
| `#/simulations/:id` | Simulation | `sim-status`, `sim-progress` (x / total + bar), `sim-score` wins/losses/draws/win rate, `cancel-button` (queued/running), battle rows `battle-row-<n>` (winner, turns, survivors, KOs), `reuse-team` |
| `#/simulations/:id/battles/:n` | Battle log | leads, `turn-<k>` blocks with event sentences, outcome, prev/next battle links |

Navigation header on every screen: "Build team", "History".
Not found → "Simulation not found" message with link to history.
