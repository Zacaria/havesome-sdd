# Feature Specification — Kanto Team Planner

**Created** 2026-12-08  
**Status** Draft  
**Input** Build an offline web app for browsing the original 151 Pokémon, exploring types, comparing Pokémon, and planning a Kanto team.

## Clarifications

### Session 2026-12-08

- Q: Which battle rules should the Kanto planner use for Pokémon typing, stats, and weaknesses? → A: Use the types, stats, and matchups as supplied by the frozen PokéAPI.

## User Scenarios & Testing

### User Story 1 — Plan a team (P1)

A trainer selects up to six Pokémon and identifies the incoming attack types that threaten their team.

**Why this priority** The team weakness summary is the main planning tool.

**Independent test** Add and remove Pokémon from an empty team and check the weakness summary after each edit.

1. Given an empty team, when the trainer adds a Pokémon, then it occupies a slot and its defensive matchups contribute to the summary.
2. Given a full team, when the trainer attempts to add a seventh Pokémon, then the team remains at six and the app explains the limit.
3. Given a team with shared weaknesses, when the trainer removes a member, then the weakness count updates.

### User Story 2 — Browse the Kanto Pokédex (P2)

A trainer browses the original 151 entries, searches by name or number, and opens an entry to see its types and base stats.

**Why this priority** The Pokédex helps trainers choose their team members.

**Independent test** Search for Pikachu and open its details.

1. Given the full Pokédex, when the trainer searches for a partial name or exact Pokédex number, then matching entries appear.
2. Given an entry, when the trainer opens it, then its number, name, types, and base stats appear.

### User Story 3 — Explore types (P3)

A trainer selects a type and sees its offensive and defensive matchups.

**Why this priority** Separate attack and defense matchups help trainers interpret the team summary.

**Independent test** Select a type and verify both directions, including applicable immunities.

1. Given a type, when viewed, then strong, weak, and ineffective attacks are distinguishable from incoming weaknesses, resistances, and immunities.

### User Story 4 — Compare two Pokémon (P3)

A trainer chooses two Pokédex entries to view their typing and stats side by side.

**Why this priority** A direct comparison supports team selection.

**Independent test** Select Bulbasaur and Charmander and inspect their corresponding stat rows.

1. Given two selected Pokémon, when the trainer views the comparison, then both names, types, and corresponding stats are aligned.

### Edge Cases

- A search with no matches shows a clear empty state.
- An empty team has no weakness counts.
- Dual typing combines both defensive multipliers, including immunities.
- A data loading failure offers a retry.

## Requirements

### Functional Requirements

- **FR-001** The Pokédex MUST contain exactly entries #001 through #151 in numeric order and support case-insensitive partial name and exact number searches.
- **FR-002** Every entry MUST open a detail view showing its number, name, types, and base stats as supplied by the frozen PokéAPI.
- **FR-003** Trainers MUST be able to inspect offensive and defensive type matchups, including immunities, as supplied by the frozen PokéAPI.
- **FR-004** Trainers MUST be able to select two Pokémon and compare their types and base stats side by side.
- **FR-005** Trainers MUST be able to add and remove team members and MUST be limited to six occupied slots.
- **FR-006** For each attacking type, the team summary MUST count members with a combined incoming damage multiplier above 1× and make shared weaknesses easy to identify.
- **FR-007** All features MUST work with the supplied local data source and no internet access. The app MUST be served on port 3000.

### Key Entities

- **Pokémon** — A Kanto Pokédex entry with a number, name, types, and base stats.
- **Type matchup** — The damage multiplier for an attacking type against a defending type.
- **Team** — An ordered selection of up to six Kanto Pokémon.
- **Comparison** — Two Pokémon selected for simultaneous viewing.

## Success Criteria

### Measurable Outcomes

- **SC-001** All 151 original entries can be found and opened, including #001 and #151.
- **SC-002** Six Pokémon can be added to an empty team, a seventh is prevented, and removing any member immediately refreshes the weakness counts.
- **SC-003** The app displays both matchup directions for every supported type and all corresponding base stats for any two selected Pokémon.
- **SC-004** A trainer can look up an entry, compare it with another, and add one to their team in under two minutes using the local service.

## Assumptions

- One trainer uses the planner in a browser without an account. Their team is saved in that browser.
- A team contains distinct Pokédex entries.
- The frozen local PokéAPI is available while the app runs.
