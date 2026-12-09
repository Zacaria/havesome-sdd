# team-planning Specification

## Purpose

Help trainers understand type matchups and identify shared defensive weaknesses in a Kanto roster.

## Requirements

### Requirement: Explore type matchups
The app SHALL show offensive and defensive strengths, weaknesses, and immunities for each type in the snapshot.

#### Scenario: Inspect Fire matchups
- **WHEN** a trainer selects Fire in the type reference
- **THEN** the app shows that Fire deals double damage to Grass and takes double damage from Water

### Requirement: Manage a team
The app SHALL let trainers add and remove up to six distinct Pokémon and retain their roster across reloads in the same browser.

#### Scenario: Manage a full roster
- **WHEN** six slots are occupied
- **THEN** a seventh Pokémon cannot be added until a member is removed

### Requirement: Summarize defensive weaknesses
The app SHALL show counts of team members weak to each incoming attacking type, prioritizing shared weaknesses. It SHALL multiply the damage factors across each member's defending types and count a member only if the result exceeds one.

#### Scenario: Evaluate a dual-type immunity
- **WHEN** the team contains Charizard and the incoming attack type is Ground
- **THEN** Charizard is excluded from that weakness count because its Flying immunity cancels all Ground damage
