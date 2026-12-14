# Data Model

Each run has a string ID and label, an ISO 8601 creation timestamp, a current status, and a configuration with case, harness, and model identifiers. The view orders records by creation time and preserves runner order on ties. The six status values are queued, build, session, verify, done, and failed.
