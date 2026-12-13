## MODIFIED Requirements

### Requirement: New run page reachable from the navigation
Run control SHALL serve a New run page at `/runs/new`. Every page SHALL show a navigation in its header with a "Runs" link to the home page (`/`), a "New run" link to `/runs/new` and a "Settings" link to `/settings`, in that order.

#### Scenario: Open from the list
- **GIVEN** the user is on the home page
- **WHEN** they click "New run" in the navigation
- **THEN** the browser shows the New run page at `/runs/new`

#### Scenario: Direct address
- **WHEN** the user opens `/runs/new` directly
- **THEN** the New run page is shown with its form

#### Scenario: Settings link on every page
- **WHEN** the user opens the home, New run, run, compare or Settings page
- **THEN** the header navigation shows "Runs", "New run" and "Settings"
