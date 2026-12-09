# app-shell Specification

## Purpose

Defines how the Kanto Team Builder web app is started and served, where its data comes from, the shared navigation, and the presentation conventions every page relies on.

## Requirements

### Requirement: Start script serves the app on port 3000
Running `/app/start.sh` SHALL start the web app listening on port 3000 without needing internet access or installing packages.

#### Scenario: App starts
- **WHEN** `/app/start.sh` is executed on a machine where the PokéAPI copy runs at `http://localhost:8000/api/v2/`
- **THEN** `http://localhost:3000/` responds with the Pokédex page

#### Scenario: Deep links load directly
- **WHEN** a browser opens any app URL such as `/pokemon/6`, `/type/electric`, `/compare`, `/team` or `/team/analysis` directly
- **THEN** the corresponding page is rendered (no 404)

### Requirement: Data comes only from the local PokéAPI
The app SHALL obtain all Pokémon, species and type data from `http://localhost:8000/api/v2/` and SHALL load images directly from the URLs the API provides. It SHALL use the current data only (`types`, `damage_relations`), never `past_types` or `past_damage_relations`.

#### Scenario: Modern types are used
- **WHEN** Clefairy (#035) is displayed anywhere
- **THEN** its type is Fairy (not Normal)

#### Scenario: Only the original 151
- **WHEN** any list of Pokémon is shown
- **THEN** it contains only Pokémon numbered 1 to 151

### Requirement: Navigation header
Every page SHALL show a header with the "Kanto Team Builder" brand (linking to the Pokédex) and links "Pokédex", "Compare" and "Team"; the Team link SHALL show a badge `n/6` with the current team size, and the link of the current section SHALL be highlighted.

#### Scenario: Team badge reflects team size
- **GIVEN** the team holds 3 Pokémon
- **WHEN** any page is displayed
- **THEN** the Team link shows `3/6`

#### Scenario: Active section
- **WHEN** the Compare page is displayed
- **THEN** the Compare link is highlighted and the others are not

### Requirement: Display conventions
Pokémon SHALL be shown by English name (from species data) and 3-digit number prefixed with `#` (e.g. `#006`). Types SHALL be shown as coloured chips labelled with the capitalised type name; a type chip SHALL link to that type's guide page.

#### Scenario: Name and number
- **WHEN** Pokémon 122 is shown
- **THEN** it is labelled `Mr. Mime` and `#122`

#### Scenario: Type chip navigation
- **WHEN** the user activates a Fire type chip on a detail page
- **THEN** the Fire type guide page opens

### Requirement: Responsive layout
Pages SHALL follow the PO mockups and remain usable at a 390 px wide viewport without horizontal page scrolling (wide tables MAY scroll within their own container).

#### Scenario: Mobile viewport
- **WHEN** any page is viewed at 390 px width
- **THEN** content stacks into a single column and the page itself does not scroll horizontally

### Requirement: Data loading errors
When the PokéAPI cannot be reached, the app SHALL show a readable error message instead of a blank page.

#### Scenario: API unavailable
- **WHEN** the PokéAPI does not respond while a page loads its data
- **THEN** the page shows an error message explaining the data could not be loaded
