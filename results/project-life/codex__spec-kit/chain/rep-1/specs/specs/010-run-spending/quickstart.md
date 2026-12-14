# Run Spending Validation

1. Start the app with ./start.sh against the runner and open http://localhost:3000.
2. Compare a completed row cost with its detail page and with the formula in the data model. Check a session failure and a build failure.
3. Compare the weekly amount with the sum for runs created within the runner window. Include a run at the start instant and exclude one at the reset instant.
4. Verify the weekly summary stays visible for an empty list. With a missing cost during the window, verify the run shows an em dash and the total is labeled partial.
