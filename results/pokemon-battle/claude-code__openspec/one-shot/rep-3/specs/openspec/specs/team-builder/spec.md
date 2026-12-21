# team-builder Specification

## Purpose

Lets a trainer compose the one current team: up to six of the 151 original Pokémon, each with up to four Red/Blue moves. It shows the Pokémon and move data the battle simulator will play.

## Requirements

### Requirement: Species catalog of the 151 originals
The team builder SHALL offer exactly the 151 Pokémon of PokéAPI's `pokemon` list (national numbers 1 to 151). Each entry SHALL show the national number, the English name, the sprite and the types. The catalog SHALL be searchable by name.

#### Scenario: Browsing the catalog
- **WHEN** the trainer opens the Pokémon picker
- **THEN** 151 entries are listed, in national number order, from #001 Bulbasaur to #151 Mew
- **AND** each entry shows its sprite, its English name (for example "Nidoran♀" for `nidoran-f`) and its types

#### Scenario: Searching by name
- **WHEN** the trainer types "char" in the picker's search field
- **THEN** only Charmander, Charmeleon and Charizard are listed

### Requirement: Today's types and base stats
Each team member SHALL show its types in slot order and its six base stats (HP, Attack, Defense, Sp. Atk, Sp. Def, Speed), taken from the current PokéAPI data. Past types and past stats SHALL be ignored.

#### Scenario: A type that changed in a later generation
- **WHEN** the trainer adds Clefairy
- **THEN** its type is shown as Fairy, not Normal

#### Scenario: Stats shown
- **WHEN** the trainer adds Pikachu
- **THEN** it shows HP 35, Attack 55, Defense 40, Sp. Atk 50, Sp. Def 50, Speed 90

### Requirement: Fixed level 50
Every team member SHALL be at level 50, and the level SHALL be shown on the member but SHALL NOT be editable.

#### Scenario: Level of a new member
- **WHEN** the trainer adds any Pokémon
- **THEN** the member shows "Lv. 50" and no control to change the level exists

### Requirement: Up to six different Pokémon
The team SHALL hold 0 to 6 members and SHALL NOT hold the same species twice. The trainer SHALL be able to remove a member and change the order of members, because the first member leads in battle.

#### Scenario: Seventh member refused
- **GIVEN** a team with six members
- **WHEN** the trainer looks at the Pokémon picker
- **THEN** adding is not possible and the app says the team is full (6/6)

#### Scenario: Duplicate species refused
- **GIVEN** Pikachu is on the team
- **WHEN** the trainer looks at Pikachu in the picker
- **THEN** it is marked as already on the team and cannot be added again

#### Scenario: Reordering
- **GIVEN** a team of Pikachu then Bulbasaur
- **WHEN** the trainer moves Bulbasaur up
- **THEN** the team order becomes Bulbasaur, Pikachu

#### Scenario: Removing
- **WHEN** the trainer removes a member
- **THEN** that member and its moves leave the team and the species can be added again

### Requirement: Moves from the Red/Blue learnset
For each member, the move choices SHALL be exactly the moves that Pokémon learns in version group `red-blue` (any learn method), with no duplicates, sorted by English move name. Each move choice and each chosen move SHALL show its English name, type, category (Physical, Special or Status), power and accuracy; a null power or accuracy SHALL be shown as "—".

#### Scenario: Choices are the Red/Blue learnset
- **WHEN** the trainer opens the move choices for Pikachu
- **THEN** only moves Pikachu learns in `red-blue` are offered, alphabetically by English name, including Thunder Shock (Electric, Special, power 40, accuracy 100)

#### Scenario: Move without power
- **WHEN** the trainer looks at Growl in the choices
- **THEN** it shows category Status and "—" for power

### Requirement: One to four different moves per member
Each member SHALL have at most four moves and SHALL NOT have the same move twice. A member with no move SHALL be flagged as needing at least one move.

#### Scenario: Fifth move refused
- **GIVEN** a member with four moves
- **WHEN** the trainer tries to add another move
- **THEN** the move is not added and the app says four moves is the maximum

#### Scenario: Move removed
- **WHEN** the trainer removes a chosen move
- **THEN** it leaves the member and can be chosen again

#### Scenario: Member without moves
- **WHEN** a member has no move
- **THEN** the member shows that it needs at least one move

### Requirement: Team name
The team builder SHALL have a text field labelled "Team name", "My team" by default, that accepts at most 20 characters; typing or pasting more SHALL keep the first 20.

#### Scenario: Default name
- **WHEN** the trainer opens the app for the first time
- **THEN** the "Team name" field holds "My team"

#### Scenario: Too long
- **WHEN** the trainer types a 25-character name
- **THEN** the field holds the first 20 characters

### Requirement: Team kept in the browser
The current team (name, members in order, and their moves) SHALL be saved in the browser on every change and restored when the app is opened again or reloaded. There SHALL be only one current team.

#### Scenario: Reload
- **GIVEN** a team named "Rock busters" with Squirtle (Water Gun, Bubble) and Oddish
- **WHEN** the trainer reloads the page
- **THEN** the same name, members, order and moves are shown
