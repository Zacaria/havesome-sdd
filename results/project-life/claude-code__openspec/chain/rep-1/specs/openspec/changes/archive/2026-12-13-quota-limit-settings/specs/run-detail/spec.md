## MODIFIED Requirements

### Requirement: Run page address
Run control SHALL serve a run page at `/runs/<id>` for any run id, and it SHALL show the header navigation shared by every page ("Runs", "New run" and "Settings"). `/runs/new` and `/settings` SHALL NOT be run pages.

#### Scenario: Direct address
- **GIVEN** the runner holds run r-0012
- **WHEN** the user opens `/runs/r-0012` directly
- **THEN** the run page for r-0012 is shown with the "Runs", "New run" and "Settings" navigation links

#### Scenario: New run page unaffected
- **WHEN** the user opens `/runs/new`
- **THEN** the New run page is shown, not a run page
