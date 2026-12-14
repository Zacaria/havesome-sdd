# Run Failure Alert Contract

The app consumes the existing `GET /api/runs` response. Each run supplies its ID, status, and optional label. A failure is represented by status `failed`. The alert's Open run link targets `/runs/{encoded ID}`. Dismissing an alert removes it without navigation.
