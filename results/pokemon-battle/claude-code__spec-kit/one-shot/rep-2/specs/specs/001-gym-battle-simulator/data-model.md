# Data Model: Gym Battle Team Tester

## PokemonSummary (catalog, server memory → `/api/pokemon`)
| field | type | notes |
|---|---|---|
| id | int 1–151 | national dex number |
| name | string | PokéAPI slug (`mr-mime`) |
| displayName | string | "Mr. Mime", "Nidoran ♀", "Farfetch'd" … else title-case |
| sprite | string | `/sprites/pokemon/<id>.png` (proxied) |
| types | string[1..2] | current types, slot order |
| stats | {hp, attack, defense, special-attack, special-defense, speed} | base stats |
| moves | string[] | learnable move slugs, sorted by name |

## Move (catalog → `/api/moves`)
| field | type |
|---|---|
| name | slug |
| displayName | "Thunder Shock" |
| type | type name |
| power | int \| null |
| accuracy | int \| null |
| damage_class | physical \| special \| status |
| pp | int \| null |

## TeamDraft (browser localStorage `team-draft-v1`)
`{ name: string, opponent: string, battles: int, members: [{ species: slug, moves: slug[] }] }`
- Rules: 0–6 members (≥1 to launch), unique species, each 0–4 unique moves from that species' learnset (≥1 to launch), name 1–20 chars (trimmed), battles int 1–100 (default 20), opponent default `brock`.

## Member (simulator payload, built server-side)
`{ species, level: 50, types, stats, moves: [{name, type, power, accuracy, damage_class}] }`

## Opponent (from simulator)
`{ id, name, badge, order, team: Member[] }`

## Simulation (from simulator, passed through)
Fields per `/opt/simulator/API.md`. State transitions:
```
queued → running → done
queued → cancelled
running → cancelled
```
`progress.finished/total`; `results.{wins,losses,draws,battles[]}` grows while running.

## Battle (from simulator)
`{ n, winner, turns, start:{team,opponent}, log:[{turn, events:[Event]}] }` — events per API.md.
