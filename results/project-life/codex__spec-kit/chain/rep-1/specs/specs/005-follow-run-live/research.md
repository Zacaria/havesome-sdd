# Research

- The local runner returns `phases` in run detail, including `name`, `started_at`, and `ended_at`. Verification uses `verify`. An active phase has a null end time. Failed runs can end before verification.
- Poll the current endpoints with a two-second delay after each request to avoid overlap. Streaming would require an additional endpoint contract. Update the active duration locally between responses.
- Keep existing rows on network errors. Skip rebuilding an unchanged list so periodic updates preserve focus in steady state.
- The local simulator's clock may differ from wall time in both date and speed. Read its optional clock on active detail requests with a 500 ms timeout. Use the reported speed to advance elapsed time between responses. Fall back to wall time for runners without the simulator endpoint.
