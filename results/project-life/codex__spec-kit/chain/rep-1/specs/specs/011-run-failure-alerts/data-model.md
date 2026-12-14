# Data Model: Run Failure Alerts

| Entity | Field | Meaning |
| --- | --- | --- |
| Observation | runId | Run identifier from a successful snapshot that reported a non-failed state |
| FailureAlert | runId | Run identifier with a prior non-failed observation and a subsequent failed status |
| FailureAlert | label | Display label, falling back to the run identifier |
| Dismissal | runId | Persistent suppression record for the alert with the same run identifier |
