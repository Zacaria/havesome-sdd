# Data Model

## Pokemon (dataset entry)
| field | type | notes |
|---|---|---|
| id | int 1..151 | Pokédex number; displayed `#006` (3-digit pad) |
| slug | string | API name, e.g. `mr-mime` |
| name | string | English display name |
| genus | string | e.g. "Flame Pokémon" |
| types | string[1..2] | modern types, slot order |
| height | number | metres |
| weight | number | kilograms |
| abilities | {name, hidden}[] | slot order |
| stats | {hp, attack, defense, spAtk, spDef, speed} | base stats; total is derived |
| description | string | English flavour text |
| image | string | relative `/media/...` URL or null |

## Type
| field | type | notes |
|---|---|---|
| id | int 1..18 | standard order |
| name | string | slug, e.g. `electric` |
| label | string | "Electric" |
| doubleTo/halfTo/noneTo | string[] | attacking relations |
| doubleFrom/halfFrom/noneFrom | string[] | defending relations |

Derived `chart[atk][def]` multiplier ∈ {0, 0.5, 1, 2}. The defensive multiplier for a Pokémon is the product over its types ∈ {0, ¼, ½, 1, 2, 4}.

## Team (localStorage `kanto-team-v1`)
`{ name: string (1..20 chars, default "My team"), members: int[] (≤6, unique, each 1..151) }`
- `add(id)` is rejected when the team is full (6) or the Pokémon is already in it. `remove(id)` removes it. Order is preserved.
- Loading sanitises the stored data: drops invalid or duplicate ids, truncates to 6, and falls back to the default name if the stored name is empty or invalid; names are truncated to 20 characters.

## TeamAnalysis (derived)
- Per attacking type (18 rows): `multipliers[memberIndex]`, `weak` = count of members with >1, `resist` = count with <1 (including 0).
- `majorThreats` = types with `weak ≥ 2 && weak > resist`, sorted by weak desc, then type id.
- `notCovered` = defending types `d` such that for every member type `t`, chart[t][d] < 2; in type order.
