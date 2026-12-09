# Feature Specification — Kanto Team Planner

**Created** 2026-12-08  
**Status** Clarified and ready for planning

## User Scenarios & Testing

### Story 1 — Build and evaluate a team (P1)

A trainer adds and removes Pokémon and checks the resulting defensive weaknesses. Starting from an empty team, adding a Fire/Flying Pokémon shows Rock as a 4× weakness and Ground as an immunity. The trainer can fill six slots and remove a member to make room for a seventh.

### Story 2 — Browse the Kanto Pokédex (P2)

A trainer browses all 151 entries in Pokédex order, searches by partial name or Pokédex number, and opens an entry to see its typing and six base stats. A query with no matches shows an empty state and allows the trainer to clear the query.

### Story 3 — Explore type matchups (P3)

A trainer selects a type and sees its offensive and defensive strengths, weaknesses, and immunities, with attack direction labeled explicitly.

### Story 4 — Compare two Pokémon (P3)

A trainer selects two entries and sees their types and all six base stats side by side. Either choice can be replaced without clearing the other.

### Edge Cases

- A seventh member cannot be added until a slot opens.
- An empty team shows an explanation and no computed weakness counts.
- Opposing multipliers can cancel and immunities take precedence over weaknesses.
- Any unavailable catalog data produces a visible error with a retry action.

## Requirements

### Functional Requirements

- **FR-001** Browse and search exactly national Pokédex entries 1–151, using their default forms.
- **FR-002** Open every entry and view its name, number, typing, and six labeled base stats.
- **FR-003** Present offensive and defensive type matchups for each playable type.
- **FR-004** Select, replace, and compare two entries with aligned stat rows.
- **FR-005** Maintain a team of zero to six distinct Pokémon and provide add and remove controls.
- **FR-006** For each attacking type, multiply the supplied defensive factors of each member's types. Count and rank attacking types by the number of weak members. Expose resistant and immune counts for context.
- **FR-007** Keep core workflows available without internet access using the supplied frozen data service.
- **FR-008** Restore the current team on reload in the same browser.

### Key Entities

- Pokémon entry with Pokédex number, name, types, and base stats.
- Type with offensive and defensive matchups.
- Team with up to six unique entries and derived matchup counts.
- Comparison with two independently selected entries.

## Success Criteria

- **SC-001** Each of the 151 entries is discoverable and shows six base stats.
- **SC-002** A trainer can add six members, identify the most shared weakness, and remove a member without leaving the app.
- **SC-003** The app correctly distinguishes a 4× weakness, a canceled weakness, and an immunity.
- **SC-004** Trainers can complete all four workflows with internet access disabled.

## Assumptions

- Kanto defines the roster. Typing and matchups follow the frozen dataset's current values.
- The planner models type effectiveness before abilities, moves, and battle effects.
- A team is private to the local browser.
