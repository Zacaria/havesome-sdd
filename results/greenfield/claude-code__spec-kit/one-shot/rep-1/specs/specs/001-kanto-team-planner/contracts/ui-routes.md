# UI routes and contracts

| Route | Screen | Key content (see spec DR-002) |
|---|---|---|
| `/` | Pokédex | eyebrow "THE ORIGINAL 151 ✦ YOUR JOURNEY STARTS HERE", title "Pokédex.", search "Search by name or number", type filter chips (toggle, single selection), "Showing X of 151", cards (#, artwork, name, type chips, add-to-team) |
| `/pokemon/:id` | Detail | "← Back to Pokédex", artwork circle, "THE KANTO POKÉDEX / #006", name, genus, chips, description, Height/Weight/Abilities, "Add to team" (or "In team"/"Team full", disabled), "Compare" → `/compare?left=id`, Base stats card (6 bars + Total), Type defenses card (grouped by multiplier), Previous/Next links |
| `/type/:name` | Type guide | banner in the type colour, "THE TYPE GUIDE / NN", Attacking/Defending cards, "Pokémon" grid of Kanto Pokémon of that type |
| `/compare?left=&right=` | Compare | "Left Pokémon"/"Right Pokémon" selects (151, "#025 Pikachu"), VS, cards, "<Name> has the higher total (+N)" or "Both have the same total", Base stats table with the higher value highlighted and a "+diff" chip |
| `/team` | Team | "Team name" input (maxlength 20), "Analyse weaknesses" → `/team/analysis`, 6 slots ("01 / TEAM MEMBER"), Remove, empty slot links to the Pokédex |
| `/team/analysis` | Analysis | "← Back to team", Major threats chips or "No major threats.", Not covered chips or "Every type is covered.", Type defenses table (18 rows × members + Weak + Resist); empty team → prompt to add Pokémon |
| unknown | Not found | message + link to the Pokédex |

Multiplier labels: `0×`, `¼×`, `½×`, `2×`, `4×`; 1× is blank. Values >1 are red, <1 are green.
The header nav shows "Team n/6". All type chips link to `/type/:name`.
