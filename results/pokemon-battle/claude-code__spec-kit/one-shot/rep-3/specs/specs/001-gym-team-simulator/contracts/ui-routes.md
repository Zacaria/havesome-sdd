# UI routes (hash router)

| Route | Screen |
|---|---|
| `#/` (default) | Team builder: team name, 6 slots (picture, name, types, base stats, moves with type/power/accuracy/class), Pokémon picker with search, move picker; opponent selector showing leader, badge and team; battles input (1–100, default 20); "Start simulation" |
| `#/simulations` | History, newest first: team name, leader, created date, status, wins/battles |
| `#/simulations/:id` | Simulation: status, progress bar, W/L/D, Cancel (queued/running only), team & opponent, battle rows appearing as they finish (n, winner, turns, survivors, KOs) linking to replay |
| `#/simulations/:id/battles/:n` | Battle replay: leads with HP, each turn's events as sentences, HP bars, final result, prev/next battle |

Navigation header on every screen: "Team builder", "History".
