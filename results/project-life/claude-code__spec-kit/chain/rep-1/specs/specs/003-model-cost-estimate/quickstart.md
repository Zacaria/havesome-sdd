# Quickstart: Ticket 3

1. `npm test` — all pass (formatters/estimate unit tests use the PO examples).
2. Start the fake runner (`/opt/runner/entrypoint.sh`, port 8000) and `./start.sh`.
3. Open http://localhost:3000/runs/new:
   - Defaults (Bill splitter, Claude Code, Claude Opus): Model shows "200K tokens", "$15.00 / M tokens", "$75.00 / M tokens", "$1.50 / M tokens"; Estimate "$1.95", "0.44 %".
   - Pick Claude Sonnet: "1M tokens", "$3.00", "$15.00", "$0.30 / M tokens"; Estimate "$0.39", "0.15 %".
   - Pick harness Codex → GPT Codex: "400K tokens"; Estimate "$0.22" (0.215 rounded half up), "0.22 %".
4. Disable JavaScript and reload: the same sections are present for the default selection.
