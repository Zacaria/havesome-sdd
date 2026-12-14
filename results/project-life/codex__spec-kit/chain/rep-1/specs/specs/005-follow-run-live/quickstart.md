# Quickstart

1. Start the dashboard with `/app/start.sh` with the local runner listening on port 8000.
2. Open `http://localhost:3000` and select a completed run. Verify recorded starts and durations in phase order.
3. Open an active run with the list open in another tab. Verify elapsed time advances, then advance the runner and verify both pages update without reload.
4. Verify polling stops on the detail page after either terminal status and that failed runs show unreached phases.
5. Interrupt and restore the runner while watching an active run. Verify both views recover automatically and retain the prior data during the interruption.
