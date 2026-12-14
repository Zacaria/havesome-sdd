# Comparison contract

- `GET /runs/compare?left=<run ID>&right=<run ID>` opens the comparison page.
- Each query parameter must identify a distinct run. The browser requests both existing `GET /api/runs/{id}` resources.
- Invalid links and missing runs show an error and a link back to All runs. Request failures also offer retry.
