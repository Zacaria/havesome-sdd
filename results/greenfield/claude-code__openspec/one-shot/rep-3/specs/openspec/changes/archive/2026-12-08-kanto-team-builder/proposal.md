# Proposal

## Why

Pokémon trainers planning a Kanto adventure have no simple, offline tool to browse the original 151 Pokémon, understand type match-ups and, above all, see at a glance which attacking types their team of up to six is weak to. A frozen copy of PokéAPI is available locally (`http://localhost:8000/api/v2/`), and there is no internet access when the app is used, so the app must be fully self-contained.

## What Changes

- New web application in `/app`, started with `/app/start.sh`, served on port 3000.
- Shared app shell: header with brand "Kanto Team Builder", navigation (Pokédex, Compare, Team with an `n/6` counter), PO-provided type colours, responsive layout (desktop 1280 px and mobile 390 px wireframes).
- Pokédex page (`/`): grid of the 151 Kanto Pokémon with search by name or number and a type filter (up to two types, AND semantics).
- Pokémon detail page (`/pokemon/<slug>`): number, name, genus, type chips, artwork, description, height, weight, abilities (hidden marked), base stats with total, type defenses grouped by multiplier, and "Add to team" / "Compare" actions.
- Type guide page (`/types/<type>`): attacking and defending relations and the Kanto Pokémon of that type.
- Compare page (`/compare?left=<slug>&right=<slug>`): two Pokémon side by side, base stats with higher value highlighted and difference shown, verdict on total.
- Team page (`/team`): up to six unique members, editable team name, persisted in the browser, shareable via `/team?ids=…`.
- Team analysis page (`/team/analysis`): per-attacking-type defense table with Weak/Resist counts, "Major threats" and "Not covered" summaries.
- All type data uses the modern chart (`types` and `damage_relations`); `past_types` and `past_damage_relations` are ignored.
- All data and images are served through the app's own origin from the local PokéAPI; no external network requests.

## Capabilities

### New Capabilities
- `app-shell`: application startup, routing, navigation header, type colours, offline data access to the local PokéAPI, display names.
- `pokedex-browsing`: the Pokédex list with search and type filter.
- `pokemon-details`: the Pokémon detail page, including type defenses and the team/compare entry points.
- `type-guide`: the per-type strengths/weaknesses page.
- `pokemon-comparison`: the side-by-side compare page.
- `team-builder`: team membership rules, persistence, naming and share URLs.
- `team-analysis`: team weakness analysis (defense table, major threats, coverage gaps).

### Modified Capabilities
- None (no existing specs).

## Impact

- New code under `/app` (server, client assets, `start.sh`, `package.json`).
- Runtime dependency: the local PokéAPI at `http://localhost:8000` (API and `/media/` sprites).
- Browser `localStorage` used for the team.
- No external services or internet access required.
