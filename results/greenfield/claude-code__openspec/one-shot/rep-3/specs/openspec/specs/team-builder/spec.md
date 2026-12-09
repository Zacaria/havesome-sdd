# team-builder Specification

## Purpose

Lets trainers assemble, name, keep and share a team of up to six distinct Kanto Pokémon.

## Requirements

### Requirement: Team membership rules
The team SHALL be an ordered list of at most 6 distinct Pokémon (numbers 1–151). Members SHALL keep the order in which they were added. Adding happens from the Pokémon detail page.

#### Scenario: No duplicates
- **WHEN** Pikachu is already in the team
- **THEN** it cannot be added a second time

#### Scenario: Maximum six
- **WHEN** the team has 6 members
- **THEN** no further Pokémon can be added

### Requirement: Team page
The `/team` page SHALL show a "Team name" field, an "Analyse weaknesses" button linking to `/team/analysis`, a "Share team" action, the count `<n> / 6`, and one card per member in team order. Each card SHALL show `0<k> / Team member`, artwork, number, display name (linking to the detail page), type chips and a "Remove" button.

#### Scenario: Member card
- **WHEN** Charizard is the first member
- **THEN** the first card shows `01 / Team member`, `#006`, `Charizard`, chips Fire and Flying and a "Remove" button

#### Scenario: Remove
- **WHEN** the user clicks "Remove" on Gyarados
- **THEN** Gyarados leaves the team, the remaining members keep their relative order and the header counter decreases by one

### Requirement: Empty team
When the team has no members, `/team` SHALL show "Your team is empty." and a "Browse the Pokédex" link to `/` instead of the member cards.

#### Scenario: Empty
- **WHEN** the team is empty and the user opens `/team`
- **THEN** "Your team is empty." and a "Browse the Pokédex" link are shown

### Requirement: Team name
The team name SHALL default to `My team` and SHALL be editable on the team page.

#### Scenario: Rename
- **WHEN** the user types `Elite Squad` in the Team name field
- **THEN** the team name becomes `Elite Squad`

### Requirement: Persistence
The team members and team name SHALL be stored in the browser and SHALL survive a page reload and a browser restart.

#### Scenario: Reload
- **WHEN** the user has built a team named `Elite Squad` with Charizard and Pikachu and reloads the page
- **THEN** the team still holds Charizard then Pikachu and is named `Elite Squad`

### Requirement: Share URL
The team SHALL be shareable via `<origin>/team?ids=<n1>,<n2>,…` listing member numbers in team order. The share action SHALL copy this URL to the clipboard and confirm with "Link copied". The team name SHALL NOT be part of the URL.

#### Scenario: Share link
- **WHEN** the team is Charizard, Gyarados, Pikachu and the user clicks "Share team"
- **THEN** `<origin>/team?ids=6,130,25` is copied and "Link copied" is shown

### Requirement: Opening a shared team
Opening `/team?ids=…` SHALL replace the current team members with the listed Pokémon in the given order, ignoring unknown or invalid numbers, keeping repeated numbers once, and keeping at most the first 6 valid entries. The stored team name SHALL be left unchanged.

#### Scenario: Valid share link
- **WHEN** the user opens `/team?ids=6,130,25`
- **THEN** the team becomes Charizard, Gyarados, Pikachu in that order and is stored

#### Scenario: Messy share link
- **WHEN** the user opens `/team?ids=25,abc,999,25,1,4,7,10,13,16`
- **THEN** the team becomes Pikachu, Bulbasaur, Charmander, Squirtle, Caterpie, Weedle
