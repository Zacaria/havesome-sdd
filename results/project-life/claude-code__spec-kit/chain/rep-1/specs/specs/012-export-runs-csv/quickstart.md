# Quickstart: Export finished runs as CSV

1. `npm test`: all tests pass, including `tests/export.test.js`.
2. Start the runner (default `http://localhost:8000`), then run `./start.sh`.
3. `curl -si localhost:3000/runs.csv`: the response is 200 with `content-disposition: attachment; filename="runs.csv"`. The first line is the header from [contracts/app-http.md](contracts/app-http.md), and the body has only `done` and `failed` rows, newest first. The r-0008 row reads `r-0008,Brownfield spec-kit,brownfield,claude-code,spec-kit,claude-opus,done,29,30,198010,31727,1260737,2035,7.2408`.
4. Open http://localhost:3000 and click "Export": `runs.csv` downloads and opens in a spreadsheet with 14 columns.
5. Stop the runner and click "Export": the banner "Can't reach the runner. The runs were not exported." appears and nothing is downloaded.
