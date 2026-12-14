# Data Model

Each run has a distinct ID and retains its stored label and configuration. The runner exposes the immediate predecessor as `retry_of` and successor as `retried_by`. Either can be null or absent in a detail record. A failed retry can acquire its own successor.

Relationships follow the lifetime of runner records. The local simulator keeps its records in memory and resets them on restart.
