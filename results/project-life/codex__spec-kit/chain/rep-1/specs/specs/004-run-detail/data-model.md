# Data Model

A run provides `Run.id` (the unique route key), `Run.label`, `Run.config` (the complete stored configuration object), `Run.status`, and `Run.created_at` (the timestamp supplied by the runner). The detail view reads the same record as the list and form use.
