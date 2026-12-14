# Data Model — Weekly Harness Quota

- **Quota snapshot** holds current usage by harness, keyed by runner harness identifier. Usage is a finite nonnegative percentage and can exceed 100%. A missing or malformed value is unavailable.
- **Estimated consumption** is the sum of typical input and output tokens multiplied by the selected model's percentage-per-million-token rate and divided by one million. The model must belong to the selected harness.
- **Projected usage** is current usage plus the estimated consumption of in-flight runs for the harness and the proposed run. A projection strictly greater than 90% blocks the start. Display formatting does not affect the decision.
