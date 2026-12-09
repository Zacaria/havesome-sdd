# Proposal

## Why

Kanto trainers have no offline tool for planning a team: they need to browse the original 151 Pokémon, understand type matchups, compare candidates and, above all, see at a glance which attacking types their team of up to six is weak to. The app must run entirely against the frozen local PokéAPI copy (`http://localhost:8000/api/v2/`) with no internet access.

## What Changes

- New web app in `/app`, started by `/app/start.sh` on port 3000, styled after the PO mockups in `po-files/` (desktop 1280 px and mobile 390 px).
- Pokédex page: grid of the 151 Pokémon with text/number search and a two-type filter.
- Pokémon detail page: number, name, genus, types, artwork, description, height/weight, abilities, base stats with bars and total, type defenses, "Add to team" and "Compare" actions.
- Type guide page per type: attacking and defending matchups and the Kanto Pokémon of that type.
- Compare page: two Pokémon side by side with stat differences and a total verdict.
- Team page: one team of up to six Pokémon, persisted in the browser and shareable through a URL carrying the Pokémon numbers in team order.
- Team analysis page: per-attacking-type multiplier table with Weak/Resist counts, "Major threats" and "Not covered" summaries.
- All data comes from the current (modern) PokéAPI data: 18 types, current Pokémon types and `damage_relations`; `past_types` and `past_damage_relations` are ignored. Evolutions are out of scope.

## Capabilities

### New Capabilities
- `app-shell`: how the app is started and served, its offline data source, navigation header, and shared presentation conventions (type chips, numbering, names).
- `pokedex-browse`: listing, searching and type-filtering the 151 Kanto Pokémon.
- `pokemon-details`: the detail page of a single Pokémon.
- `type-guide`: per-type attacking/defending matchups and the Pokémon of that type.
- `pokemon-compare`: side-by-side base-stat comparison of two Pokémon.
- `team-builder`: composing, persisting and sharing a team of up to six Pokémon.
- `team-analysis`: the team's defensive weakness table, major threats and offensive coverage gaps.

### Modified Capabilities
- None (no existing specs).

## Impact

- New code under `/app` (Node.js server with no third-party dependencies, static front-end, tests); `start.sh` entry point.
- Runtime dependency only on the local PokéAPI at `http://localhost:8000/api/v2/` and its `/media/` sprites; no internet access, no npm registry.
