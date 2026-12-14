# Quickstart

1. Start the app with `./start.sh` and a runner available.
2. Open a failed run without a successor and select Retry. Check that the destination has a different ID and matching label and configuration.
3. Follow Retry of back to the source. Reload and follow Retried by forward.
4. Check that completed runs and sources with recorded successors lack the Retry action. Verify a direct POST for either source returns 409.
5. Simulate a runner refusal and verify the source stays open and shows the returned error.
