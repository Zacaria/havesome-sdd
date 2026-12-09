# UI routes (history API)

| Route | View |
|---|---|
| `/` | Pokédex: search (name/number), type filter chips, "Browse types", cards (#, image, name, types, add) |
| `/pokemon/:id` | Detail: artwork, name, genus, types, description, height, weight, abilities, Add to team, Compare, Base stats (bars + total), Type defenses, prev/next |
| `/type/:name` | Type: hero in type colour, Attacking (2×/½×/0×), Defending (weak/resists/immune), Pokémon of this type |
| `/compare?a=:id&b=:id` | Compare: two selects, artwork, headline "X has the higher total (+N)", stat table with diff chips |
| `/team` | My team: name input, Analyse weaknesses, 6 slots (filled/empty), remove, share link copy |
| `/team?ids=1,2,3` | replaces team, then shows `/team` |
| `/team/analysis` | Major threats, Not covered, Type defenses table (18 rows × members + Weak/Resist) |
| other | Not found |
Nav: Pokédex / Compare / Team (n/6) — active item dark pill.
Stable hooks for testing: `data-testid` on key elements (search, type-filter, pokemon-card, team-count, team-slot, major-threats, not-covered, defense-row).
