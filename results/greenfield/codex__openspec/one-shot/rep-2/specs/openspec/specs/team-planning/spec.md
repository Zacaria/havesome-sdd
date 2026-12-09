# team-planning Specification

## Purpose

Help Kanto trainers assemble a roster and identify attacking types that threaten multiple members.

## Requirements

### Requirement: Manage a team of six

The app SHALL allow trainers to add and remove up to six distinct Kanto Pokémon and preserve the roster across reloads in the same browser.

#### Scenario: Reach the team limit

- **WHEN** the team contains six Pokémon
- **THEN** adding another Pokémon is disabled until a member is removed.

### Requirement: Show defensive weaknesses

The app SHALL rank attacking types by the number of team members that take more than neutral damage and identify each affected member.

#### Scenario: Evaluate a dual-type team member

- **WHEN** a member has two defending types
- **THEN** the app multiplies their incoming damage factors and counts that member once only if the product exceeds one.

### Requirement: Run locally

The app SHALL start on port 3000 through `/app/start.sh` and use the local PokéAPI for data and artwork.

#### Scenario: Run without internet

- **WHEN** the app starts with the frozen PokéAPI available at localhost port 8000
- **THEN** browsing, comparison, type exploration and team management work without internet access.
