# Data Model: Gym Battle Team Tester

## CatalogPokemon (server → browser, from PokéAPI)
| field | type | notes |
|---|---|---|
| id | int 1–151 | National Dex number |
| name | string | PokéAPI slug, sent as `species` |
| displayName | string | English species name |
| types | string[1..2] | slot order |
| stats | {hp, attack, defense, special-attack, special-defense, speed} | base stats, ints |
| sprite | string \| null | app-relative URL `/sprites/pokemon/{id}.png` |
| moves | string[] | red-blue move slugs, sorted by English move name |

## CatalogMove
| field | type | notes |
|---|---|---|
| name | string | slug |
| displayName | string | English name |
| type | string | |
| power | int \| null | shown "—" when null |
| accuracy | int \| null | shown "—" when null |
| damage_class | "physical" \| "special" \| "status" | |

## TeamDraft (browser, localStorage)
- `name`: string, 1–20 chars (trimmed length) to start.
- `opponent`: gym leader id (default `brock`).
- `battles`: int 1–100, default 20 (label "Battles").
- `members`: ordered, 0–6 `{species, moves: string[0..4]}`; species unique; moves unique within a member, each in that species' red-blue pool.
- **Valid to send** when name ok, 1–6 members, each member 1–4 moves, battles ok.

## Member (payload, simulator contract)
`{species, level: 50, types, stats, moves:[{name, type, power, accuracy, damage_class}]}` — built from TeamDraft + catalog.

## Simulation / Battle / Event
As defined by the simulator (`/opt/simulator/API.md`); the app does not reshape them.
State machine: `queued → running → done`; `queued|running → cancelled` (user cancel).

## Derived (results.js)
- `winRate = wins / finished` (shown as % with finished>0).
- `koTotals[species] = Σ battles[i].kos[species]`.
