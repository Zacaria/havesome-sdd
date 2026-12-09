# UI Routes (hash based)

| Route | View | Nav active |
|---|---|---|
| `#/` | Pokédex: search (name/number), type filter chips (multi-toggle, OR within types), grid of cards with an add/remove team button | Pokédex |
| `#/pokemon/:id` | Detail: artwork, genus, types, flavour, height/weight/abilities, Add to team, Compare, Base stats card, Type defenses card | Pokédex |
| `#/type/:name` | Type guide: coloured hero, Attacking card, Defending card, Kanto Pokémon of the type | Pokédex |
| `#/compare?left=:id&right=:id` | Compare: two selects, VS, higher total headline, stats table with +diff badges | Compare |
| `#/team` | My team: team name input, Analyse weaknesses button, member cards with Remove, empty slots linking to Pokédex | Team |
| `#/team/analysis` | Analysis: Major threats card, Not covered card, Type defenses table (18 rows × members + Weak + Resist) | Team |
| anything else | Not-found message with a link back to the Pokédex | — |

The header is always visible and shows the team counter badge `n/6`.

Stable test hooks: `data-testid` attributes on key elements (e.g. `pokemon-card`, `team-count`, `major-threats`, `not-covered`, `search-input`, `add-to-team`).
