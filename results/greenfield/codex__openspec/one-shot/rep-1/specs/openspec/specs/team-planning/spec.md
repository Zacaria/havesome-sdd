# team-planning Specification

## Purpose

Help trainers assemble a Kanto roster and spot shared defensive weaknesses.

## Requirements

### Requirement: Manage a team of up to six Pokémon
The app SHALL let trainers add and remove original Pokémon and save the team locally in their browser. The team SHALL allow up to six distinct members.

#### Scenario: Fill and edit the team
- **WHEN** a trainer fills six slots
- **THEN** they can remove a member to make space, and the app prevents additions while the team is full

#### Scenario: Return to the app
- **WHEN** a trainer reloads the app in the same browser
- **THEN** the saved team appears

### Requirement: Summarize defensive weaknesses
The app SHALL show which attacking types deal super-effective damage to team members and the number of affected members for each type. It SHALL multiply the defensive modifiers for both types of a dual-type Pokémon and count a member only if the product exceeds one.

#### Scenario: Analyze overlapping weaknesses and immunity
- **WHEN** the team contains Charizard, Pidgeot, and Geodude
- **THEN** the Electric weakness count is two, Geodude is immune to Electric, and Charizard takes quadruple damage from Rock
