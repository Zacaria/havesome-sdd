# pokedex-browse Specification

## Purpose

Lets trainers browse the 151 original Pokémon and narrow the list by name, number or type so they can find candidates for their team.

## Requirements

### Requirement: Pokédex grid
The Pokédex page (`/`) SHALL show one card per Pokémon in number order, each with its number, name, artwork and type chips, and a "Showing X of 151" count. Activating a card SHALL open that Pokémon's detail page.

#### Scenario: Initial list
- **WHEN** the Pokédex page is opened with no search or filter
- **THEN** 151 cards are shown starting with #001 Bulbasaur and the count reads "Showing 151 of 151"

#### Scenario: Open details
- **WHEN** the user activates the Charizard card
- **THEN** the detail page for #006 opens

### Requirement: Search by name or number
A search box SHALL filter the list as the user types. A query made only of digits, optionally preceded by `#`, SHALL match the Pokémon whose number equals that value. Any other query SHALL match Pokémon whose English name contains the text, ignoring case. Leading/trailing spaces SHALL be ignored; an empty query matches all.

#### Scenario: Substring name match
- **WHEN** the user types `CHU`
- **THEN** Pikachu and Raichu are listed and the count reads "Showing 2 of 151"

#### Scenario: Number match
- **WHEN** the user types `#25` or `25` or `025`
- **THEN** only Pikachu is listed

#### Scenario: No results
- **WHEN** the user types `zzz`
- **THEN** no cards are shown, the count reads "Showing 0 of 151" and a "No Pokémon found." message is shown

### Requirement: Type filter
The page SHALL offer the 18 types as toggle chips in type order. Up to two types MAY be selected; a Pokémon SHALL be listed only if it has every selected type. Selecting a third type SHALL deselect the oldest selected one. Activating a selected type SHALL deselect it. Search and type filter SHALL combine.

#### Scenario: Two types
- **WHEN** the user selects Fire then Flying
- **THEN** only Charizard and Moltres are listed

#### Scenario: Third type drops the oldest
- **GIVEN** Fire then Flying are selected
- **WHEN** the user selects Water
- **THEN** Flying and Water are selected, Fire is not, and only Gyarados is listed

#### Scenario: Combined with search
- **GIVEN** Poison is selected
- **WHEN** the user types `nido`
- **THEN** only the Nidoran/Nido* Pokémon are listed
