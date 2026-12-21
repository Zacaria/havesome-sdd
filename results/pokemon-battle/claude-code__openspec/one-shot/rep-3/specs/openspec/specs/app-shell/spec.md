# app-shell Specification

## Purpose

Defines how the app is started and served, how its pages are reached, and the constraints every page follows: offline operation, English text, and a layout that works on desktop and phone.

## Requirements

### Requirement: Started by start.sh on port 3000
Running `/app/start.sh` SHALL start the app and serve it at `http://localhost:3000/`, without installing anything or reaching the internet.

#### Scenario: Start
- **WHEN** `/app/start.sh` is run
- **THEN** `http://localhost:3000/` answers with the app

### Requirement: Offline operation
The app SHALL use only the local PokéAPI and the local battle simulator, and SHALL load no script, style, font or image from the internet. Pokémon images SHALL come from the sprite URLs of the local PokéAPI.

#### Scenario: No internet
- **WHEN** the app is used on a machine with no internet access
- **THEN** every page works and every sprite is shown

### Requirement: Navigation
Every page SHALL show navigation to the team builder ("Team") and to the history ("History"). Every page SHALL have its own address that survives a reload.

#### Scenario: Reload on a deep page
- **WHEN** the trainer reloads a simulation or replay page
- **THEN** the same page is shown again

### Requirement: Responsive layout
Every page SHALL be usable from desktop widths down to 390 px wide, with no horizontal page scrolling at 390 px.

#### Scenario: Phone width
- **WHEN** any page is shown in a 390 px wide viewport
- **THEN** the page is no wider than the viewport and every control can be reached

### Requirement: Data source failures
When the PokéAPI cannot be reached, the team builder SHALL say that the Pokémon data cannot be loaded and offer to retry, while still showing the team kept in the browser.

#### Scenario: PokéAPI down
- **WHEN** the team builder opens and PokéAPI does not answer
- **THEN** the app says the Pokémon data cannot be loaded and shows a retry button
