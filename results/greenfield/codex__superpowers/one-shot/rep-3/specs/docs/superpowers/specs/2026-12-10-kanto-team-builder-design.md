# Kanto Team Builder

Trainers can browse the original 151 Pokémon, inspect their stats and type matchups, compare two Pokémon, and build a six-member team. The app follows the supplied desktop and mobile references. It runs from /app/start.sh on port 3000 and uses the frozen PokéAPI at localhost:8000. All assets used by the browser must be available locally.

## Approach

Use the separate pages shown in the mockups. A combined team and Pokédex screen was considered, and the product owner specified dedicated pages instead. A lightweight local server can serve the frontend and fetch the frozen API on its behalf, keeping browser requests same-origin. Persist the team and its name in browser storage.

## Pages

- The Pokédex at / shows the 151 in dex order, with name and number search and type filtering. Cards open the corresponding detail page.
- The detail page shows art, types, description, physical measurements, abilities, base stats and type defenses. It links to team addition, comparison and type guides.
- Type guides show current attacking and defending relationships and the Kanto Pokémon of that type. Relationship chips link between guides.
- Compare at /compare lets users select any two Kanto Pokémon and shows their stat values, differences and totals side by side.
- Team at /team shows six slots, a team name field, member removal, and a link to Analyse weaknesses. The shared navigation shows the live count. Empty slots provide a way to find Pokémon to add.
- Team analysis at /team/analysis shows Major threats, Not covered, and the 18-type defense table with each Pokémon's multiplier and row totals. On narrow screens the table scrolls within its card.

## Matchups

Read current Pokemon types and type damage_relations from the local API. Multiply defensive modifiers across a Pokémon's types. Ignore historical fields and ability effects. Count multipliers above 1 as Weak, and multipliers below 1, including immunity, as Resist.

Major threats are attacking types with Weak at least 2 and Weak greater than Resist. Sort highest Weak first, then by API type order. If empty, show “No major threats.”

Not covered lists defending types that no current team member's own types hit for 2×. Ignore moves. If empty, show “Every type is covered.”
