# Feature Specification: Kanto Team Planner

**Created**: 2026-12-08  
**Status**: Ready for planning  
**Input**: Browse the original 151 Pokémon, inspect details and types, compare two Pokémon, and plan a team with visible weaknesses.

## User Scenarios & Testing

### User Story 1 - Plan a team (Priority: P1)

Trainers add or remove Pokémon and review their team's exposure to incoming attacks.

**Why this priority**: Team building is the primary purpose.

**Independent Test**: Add Charizard and Pikachu, see one Rock weakness and one Ground weakness, and remove Charizard to clear the Rock weakness.

**Acceptance Scenarios**:

1. Given an empty team, when a Pokémon is added, then the team shows the member and updates its weakness counts.
2. Given six members, when the trainer attempts to add another, then the team stays at six and shows its capacity.
3. Given a saved team, when the trainer reloads, then the same members and analysis appear.

### User Story 2 - Browse and inspect Pokémon (Priority: P2)

Trainers find the original 151 by browsing or searching, then open a record to see details.

**Why this priority**: Trainers need a catalog to make informed choices.

**Independent Test**: Browse from Bulbasaur to Mew, search for 025, and open Pikachu to see six base stats.

**Acceptance Scenarios**:

1. Given the catalog, when the trainer searches by name or number, then matching entries appear.
2. Given any entry, when it is opened, then its name, number, typing, dimensions, abilities and six base stats appear.

### User Story 3 - Explore type matchups (Priority: P3)

Trainers see offensive and defensive effectiveness for any standard type.

**Why this priority**: Type matchups explain team vulnerabilities and help trainers choose replacements.

**Independent Test**: Select Fire and see Grass under strong offensive matchups and Water under incoming weaknesses.

**Acceptance Scenarios**:

1. Given the type explorer, when a type is selected, then strengths, weaknesses, resistances and immunities are shown with direction and multiplier.

### User Story 4 - Compare two Pokémon (Priority: P4)

Trainers select two Pokémon and compare their types and base stats in aligned rows.

**Why this priority**: Comparison helps trainers choose between candidates.

**Independent Test**: Select Pikachu and Raichu and compare their Speed values side by side.

**Acceptance Scenarios**:

1. Given two selected Pokémon, when the trainer replaces one, then the other selection stays and the comparison updates.

### Edge Cases

- A duplicate selection cannot consume a team slot.
- A search with no results provides an empty state and a way to clear the query.
- With no team members, the analysis prompts the trainer to add a Pokémon.
- An unavailable data service offers a retry.

## Requirements

### Functional Requirements

- **FR-001**: Show exactly national Pokédex entries 1–151 in their default forms and support name and Pokédex number search.
- **FR-002**: Open each entry's details and six base stats.
- **FR-003**: Show the standard attacking and defending relationships for all 18 types.
- **FR-004**: Allow any two catalog Pokémon to be selected for an aligned comparison.
- **FR-005**: Add and remove up to six unique Pokémon and restore the team after reload in the same browser.
- **FR-006**: For each attacking type, multiply the effectiveness against each member's defending types and count members with a result greater than 1. Surface the highest counts first and identify the affected members.
- **FR-007**: Run with the supplied local data source and no internet access. Start on port 3000 using the requested launch script.

### Key Entities

- Pokémon, with Pokédex number, name, types, attributes and base stats.
- Type, with offensive and defensive matchup relationships.
- Team, with up to six selected Pokémon and weakness counts by attacking type.

## Success Criteria

- **SC-001**: All 151 entries can be browsed and individually inspected.
- **SC-002**: Six different Pokémon can be added, a seventh is prevented, and the six survive refresh.
- **SC-003**: A dual-type 4× weakness counts once per member and a dual-type neutral or immune matchup contributes zero.
- **SC-004**: All 18 types can be selected and any two entries display six aligned base stat rows.
- **SC-005**: All primary workflows function when external network access is unavailable.

## Assumptions

- Kanto identifies the roster. Typing and stats use the snapshot's default data, including its current 18-type chart.
- A single team is saved per browser. The app uses the frozen local Pokémon data and artwork where available.

## Clarifications

The clarification pass recorded the roster, matchup rules, and browser persistence defaults above. No unresolved decisions remained.
