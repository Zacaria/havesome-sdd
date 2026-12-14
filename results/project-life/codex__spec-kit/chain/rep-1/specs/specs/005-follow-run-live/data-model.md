# Data Model

Each run has its existing status and zero or more phase records. Phase names are queued, build, session, and verify. Match records by name and display in lifecycle order. A phase with a valid start and end has a fixed duration. Only an unended phase matching the active run status has elapsed time based on the runner clock when available and wall time otherwise. Terminal states are done and failed. Missing or invalid timing displays unavailable.
