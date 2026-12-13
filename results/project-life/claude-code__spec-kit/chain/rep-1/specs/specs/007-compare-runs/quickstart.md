# Quickstart: Compare two runs

1. `npm test` — all tests pass (including tests/compare.test.js).
2. Start the fake runner on :8000 and `./start.sh`.
3. Open `/`: each row has a "Select r-XXXX" checkbox; "Compare" is disabled.
4. Tick two runs → "Compare" is enabled; tick a third → it is disabled again; untick → it is enabled.
5. Press "Compare" → the URL is `/compare?a=<older>&b=<newer>`; the table matches [contracts/app-http.md](contracts/app-http.md).
6. Open the same URL in a private window → the same table.
7. `/compare?a=r-0001&b=r-0001` → "Pick two different runs to compare."; `/compare?a=r-9999&b=r-0001` → "Run not found".
