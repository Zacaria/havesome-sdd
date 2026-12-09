# team-builder Specification

## Purpose

Lets a trainer assemble and keep one named team of up to six distinct Kanto Pokémon in their browser.

## Requirements

### Requirement: Single team of up to six unique members
The app SHALL keep exactly one team with at most 6 members, in the order they were added. A Pokémon SHALL NOT appear in the team more than once.

#### Scenario: No duplicates
- **WHEN** Pikachu is already in the team
- **THEN** there is no way to add Pikachu again

#### Scenario: Limit
- **WHEN** the team has 6 members
- **THEN** no further Pokémon can be added

### Requirement: Team persists in the browser
The team's members and name SHALL be saved in the browser and restored after a reload or when the app is reopened in the same browser.

#### Scenario: Reload
- **WHEN** the user adds Charizard and Gyarados, renames the team "Gym run", and reloads
- **THEN** the team still has Charizard and Gyarados and is named "Gym run"

### Requirement: Team page
The Team page `/team` SHALL show the heading "My team", the count "<n> / 6", the team name field, an "Analyse weaknesses" button linking to `/team/analysis`, and one card per member in team order. Each card SHALL show the slot label ("01 / Team member"), artwork, number, name (linking to the detail page), type chips and a "Remove" button.

#### Scenario: Remove a member
- **WHEN** the user clicks "Remove" on Gyarados's card
- **THEN** Gyarados leaves the team, the remaining cards close up in order and the counters decrease

#### Scenario: Empty team
- **WHEN** the team has no members
- **THEN** the page shows "0 / 6" and a "Your team is empty." message with a link to the Pokédex

### Requirement: Team name
The team name field SHALL default to "My team" and SHALL accept at most 20 characters; typing or pasting more SHALL keep only the first 20. Changes SHALL be saved as the user types. If the field is left blank, the saved name SHALL fall back to "My team" when the page is next loaded.

#### Scenario: Truncation
- **WHEN** the user types "Elite Four Challengers Team" (27 characters)
- **THEN** the field holds "Elite Four Challenge" (the first 20 characters)

#### Scenario: Blank name
- **WHEN** the user clears the name and reloads
- **THEN** the field shows "My team"
