# Data Model: Gym Team Simulator

## Species (catalogue, server-built, read-only)
| field | type | notes |
|---|---|---|
| id | int 1–151 | national dex number |
| name | slug | e.g. `mr-mime` (sent as `species`) |
| displayName | string | English name, e.g. `Mr. Mime` |
| types | string[1..2] | current types, slot order |
| stats | {hp, attack, defense, special-attack, special-defense, speed} | base stats, ints |
| sprite | string | app-relative URL `/sprites/{id}.png` |
| moves | slug[] | Red/Blue learnable moves, sorted by display name |

## Move (catalogue)
| field | type | notes |
|---|---|---|
| name | slug | |
| displayName | string | |
| type | string | |
| power | int \| null | null shown as "—" |
| accuracy | int \| null | null shown as "—" |
| damage_class | `physical` \| `special` \| `status` | |

## Team (browser `localStorage` key `gts.team.v1`)
```json
{"name": "My team", "members": [{"species": "pikachu", "moves": ["thunder-shock", "quick-attack"]}], "opponent": "brock", "battles": 20}
```
Validation (mirrors simulator rules): name 1–20 chars after trim; 1–6 members; unique species;
each member 1–4 distinct moves from its learnable list; battles integer 1–100; opponent one of 8 ids.

## Submitted member (built at submit time)
`{species, level: 50, types, stats, moves:[{name, type, power, accuracy, damage_class}]}`.

## Opponent, Simulation, Battle
As defined by the simulator (`/opt/simulator/API.md`), relayed unchanged.

### Simulation state transitions
`queued → running → done`; `queued|running → cancelled` (via Cancel). Cancel shown only for `queued`/`running`.
