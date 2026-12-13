# Spec Delta

## MODIFIED Requirements

### Requirement: List stays current
While the home page is open, the list SHALL refresh from the runner on its own every 2 seconds, showing new runs and status changes without a page reload.

#### Scenario: Status change appears
- **GIVEN** the home page is open and run r-0012 shows "Queued"
- **WHEN** the runner moves r-0012 to `build`
- **THEN** at the list's next refresh (within 3 seconds) its Status cell reads "Building" without the user reloading

#### Scenario: New run appears
- **GIVEN** the home page is open
- **WHEN** a new run is created on the runner
- **THEN** at the list's next refresh (within 3 seconds) it appears as the first row
