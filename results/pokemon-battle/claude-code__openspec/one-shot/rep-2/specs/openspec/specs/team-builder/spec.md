# team-builder Specification

## Purpose

Lets a trainer compose a team of original Pokémon with their moves, seeing the data that matters for battle, and keeps that team in the browser between visits.

## Requirements

### Requirement: Pokémon catalog
The team builder SHALL offer exactly the 151 original Pokémon from the local PokéAPI to choose from, each shown by its official English name (never the API slug).

#### Scenario: Picking from the catalog
- **WHEN** the trainer opens the Pokémon picker
- **THEN** all 151 Pokémon are offered, in National Dex order, under their English names (for example "Mr. Mime", not "mr-mime")

#### Scenario: Searching the catalog
- **WHEN** the trainer types part of a name into the picker
- **THEN** only Pokémon whose English name contains that text (ignoring case) are offered

### Requirement: Team size and uniqueness
A team SHALL hold between zero and six members while it is being built, and SHALL NOT hold the same species twice.

#### Scenario: Seventh member refused
- **WHEN** the team already has six members
- **THEN** the trainer cannot add another Pokémon

#### Scenario: Duplicate species refused
- **WHEN** a species is already in the team
- **THEN** that species cannot be added again

#### Scenario: Removing a member
- **WHEN** the trainer removes a member
- **THEN** it leaves the team along with its moves, and the other members keep their order

### Requirement: Member details
Every team member SHALL be shown with its level (always 50), its current PokéAPI types in slot order, and its six base stats: HP, Attack, Defense, Sp. Atk, Sp. Def and Speed.

#### Scenario: Member shows types and stats
- **WHEN** Pikachu is added to the team
- **THEN** its card shows "Lv. 50", the type Electric, and base stats HP 35, Attack 55, Defense 40, Sp. Atk 50, Sp. Def 50, Speed 90

#### Scenario: Current types are used
- **WHEN** Clefairy is added to the team
- **THEN** its type is shown as Fairy, the current PokéAPI value, not its past Normal typing

### Requirement: Move choice
Each member SHALL have up to four different moves, chosen only from the moves that species learns in the Red/Blue version group (by any learn method). Every move is shown by its English name with its type, power (a dash when it has none) and category: Physical, Special or Status.

#### Scenario: Move options are the Red/Blue learnset
- **WHEN** the trainer opens the move choice for a member
- **THEN** only moves that species learns in red-blue are offered, each with its type, power and category

#### Scenario: Status moves allowed
- **WHEN** the trainer picks Growl for a member
- **THEN** the move is accepted and shown with category Status and power "—"

#### Scenario: Fifth move refused
- **WHEN** a member already has four moves
- **THEN** no further move can be added to it

#### Scenario: Same move twice refused
- **WHEN** a member already knows a move
- **THEN** that move cannot be chosen again for that member

#### Scenario: Removing a move
- **WHEN** the trainer removes one of a member's moves
- **THEN** that move leaves the member and the other moves stay

### Requirement: Team name
The team SHALL have a name, edited in a field labelled "Team name". It defaults to "My team" and holds at most 20 characters; anything typed beyond 20 characters is dropped.

#### Scenario: Default name
- **WHEN** a trainer opens the app for the first time
- **THEN** the Team name field holds "My team"

#### Scenario: Long name truncated
- **WHEN** the trainer types a 25-character name
- **THEN** the field keeps only the first 20 characters

### Requirement: Team persistence
The team (name, members and their moves) SHALL be kept in the browser and restored after a page reload, and after the trainer visits other pages of the app or runs a simulation.

#### Scenario: Reload keeps the team
- **GIVEN** a team with two members and their moves
- **WHEN** the trainer reloads the page
- **THEN** the same name, members, order and moves are shown

### Requirement: Team readiness
A team SHALL be sendable to the simulator only when it has a non-blank name, at least one member, and at least one move for every member. Otherwise the app says what is missing.

#### Scenario: Member without moves
- **WHEN** a member has no moves
- **THEN** the simulation cannot be started, and the app says that member needs at least one move

#### Scenario: Empty team
- **WHEN** the team has no members
- **THEN** the simulation cannot be started, and the app says to add at least one Pokémon

### Requirement: Catalog availability
When PokéAPI cannot be reached, the team builder SHALL show an error message instead of an empty or broken catalog.

#### Scenario: PokéAPI down
- **WHEN** PokéAPI does not answer
- **THEN** the builder shows a message that Pokémon data could not be loaded
