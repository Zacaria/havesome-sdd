# Proposal

## Why

Pokémon trainers planning a Kanto run have no single offline tool to browse the original 151 Pokémon, check type matchups, compare candidates and, above all, see at a glance which attacking types their team of six is weak to. A frozen PokéAPI copy runs locally (`http://localhost:8000/api/v2/`) and there is no internet access when the app is used, so the app has to work entirely against that local data.

## What Changes

- New web app in `/app`, started by `/app/start.sh` on port 3000, with no internet access at runtime. All data, including official artwork, comes from the local PokéAPI.
- Routes: `/` (Pokédex), `/pokemon/<slug>` (detail), `/types/<type>` (type guide), `/compare`, `/team`, `/team/analysis`.
- Pokédex: the 151 Kanto Pokémon as cards. Search matches part of the name (case-insensitive) or an exact number (with or without `#`). A type filter accepts up to two types, and a Pokémon must match all selected types. The page shows a result count and an empty state with "Clear filters".
- Pokémon detail: artwork, number, name, genus, type chips, an English description, height, weight and abilities. Six base stats plus a total. Type defenses grouped by multiplier. Previous/next links, plus "Add to team" (with a message when the team is full) and "Compare" buttons.
- Type guide: attacking and defending relations for each of the 18 current types, plus the Kanto Pokémon of that type with a count.
- Compare: two pickers, side-by-side stats with the higher value highlighted and the difference shown, and a verdict on the totals.
- Team: one team of up to 6 unique Pokémon plus a name (up to 20 characters), saved in the browser so it survives a reload.
- Team analysis: a table of the 18 attacking types against each member's multiplier, with Weak/Resist counts. It also shows "Major threats" (Weak ≥ 2 and Weak > Resist) and "Not covered" (defending types that none of the members' own types hit for 2×). An empty-team state replaces both when the team has no members.
- Layout and colors follow the PO mockups (`po-files/*.png`). Every page works at 390px wide with no sideways scrolling of the page.
- Type data uses the current `types`/`damage_relations`. `past_types` and `past_damage_relations` are ignored.

## Capabilities

### New Capabilities
- `app-shell`: hosting and startup, routes, navigation header with team counter, type chips linking to type pages, offline data access, responsive layout.
- `pokedex-browse`: the Pokédex list with search, type filter, result count and empty state.
- `pokemon-detail`: the per-Pokémon detail page (info, stats, type defenses, navigation, team/compare actions).
- `type-guide`: the per-type strengths/weaknesses page and the Pokémon of that type.
- `pokemon-compare`: side-by-side comparison of two Pokémon's base stats.
- `team-builder`: managing the one saved team (members, name, limits, persistence).
- `team-analysis`: the team's defensive weakness analysis, major threats and offensive coverage gaps.

### Modified Capabilities
(none)

## Impact

- New code under `/app` (server, static frontend, `start.sh`). No external packages: the npm registry is unreachable, so the app uses only Node built-ins and vanilla browser JS.
- Runtime dependency on the local PokéAPI at `http://localhost:8000/api/v2/` and its `/media/` sprites.
- Browser `localStorage` holds the team.
