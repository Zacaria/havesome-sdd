# Quickstart: Ticket 9

1. `npm test` — all suites pass (settings, quota, new-run, render, server).
2. `./start.sh` with a runner reporting Claude Code at 88.6 %.
3. Open `/settings` (top-bar link): every harness shows 95. Set Claude Code to 90, Save → "Settings saved."; reload → 90. Enter 0 or 12.5 → "Enter a whole number from 1 to 100.", nothing saved.
4. `/runs/new`, Claude Code + a case/model estimated > 1.4 %: "This run would take Claude Code over 90 % of its weekly quota." + unticked "Start anyway"; "Start run" disabled. Tick → enabled → run starts.
5. Pick a choice that fits: alert and checkbox gone, "Start run" enabled.
6. `curl -d 'label=x&case=…&harness=claude-code&approach=…&model=…' /runs/new` → 422, no run; adding `start_anyway=1` → 303.
7. Failed run over the limit: Retry → alert + "Start anyway" next to Retry; tick → retried.
