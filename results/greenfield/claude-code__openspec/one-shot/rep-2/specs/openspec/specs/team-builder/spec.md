# team-builder Specification

## Purpose

Lets a trainer assemble a single team of up to six Kanto Pokémon, keep it across browser reloads, and share it through a link.

## Requirements

### Requirement: Single team of up to six
The app SHALL keep exactly one team, an ordered list of at most six distinct Pokémon. Adding appends to the end; adding a Pokémon already in the team or adding to a full team SHALL have no effect.

#### Scenario: Seventh Pokémon refused
- **GIVEN** the team holds six Pokémon
- **WHEN** the user tries to add another Pokémon
- **THEN** the team still holds the same six Pokémon

### Requirement: Team page
The Team page (`/team`) SHALL show the team size as `n / 6`, a "Team name" field (default "My team"), an "Analyse weaknesses" button opening the analysis page, and one card per member in team order labelled `NN / TEAM MEMBER` with artwork, number, name, type chips and a "Remove" action. Remaining slots up to six SHALL be shown as empty slots linking to the Pokédex.

#### Scenario: Remove a member
- **GIVEN** the team is Charizard, Gyarados, Pikachu
- **WHEN** the user removes Gyarados
- **THEN** the team is Charizard, Pikachu in that order and the badge shows `2/6`

#### Scenario: Empty team
- **WHEN** the Team page is shown with no members
- **THEN** it shows `0 / 6`, six empty slots and an invitation to add Pokémon from the Pokédex

### Requirement: Team persists across reloads
The team members, their order and the team name SHALL be stored in the browser and restored when the app is reloaded or reopened.

#### Scenario: Reload
- **GIVEN** the team is Charizard, Pikachu and the name is "Gym run"
- **WHEN** the page is reloaded
- **THEN** the team is still Charizard, Pikachu named "Gym run"

### Requirement: Shareable team URL
While the Team page is shown, its URL SHALL be `/team?ids=<n1>,<n2>,...` listing the members' numbers in team order (`/team` when empty), and a "Copy share link" action SHALL copy the full URL. Opening a Team URL carrying `ids` SHALL replace the stored team with those Pokémon in that order, ignoring values that are not numbers 1–151, duplicates, and anything beyond the sixth.

#### Scenario: URL reflects team
- **GIVEN** the team is Charizard, Gyarados, Pikachu
- **WHEN** the Team page is shown
- **THEN** the URL is `/team?ids=6,130,25`

#### Scenario: Opening a shared link
- **WHEN** a browser opens `/team?ids=143,65,3`
- **THEN** the team becomes Snorlax, Alakazam, Venusaur in that order and is stored for later reloads

#### Scenario: Invalid entries ignored
- **WHEN** a browser opens `/team?ids=25,999,abc,25,1`
- **THEN** the team becomes Pikachu, Bulbasaur
