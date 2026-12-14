# Verify the New run cost preview

1. With the runner available, launch the app using `./start.sh` and open `/runs/new`.
2. Leave the case blank and select Claude Code and Claude Opus. Expect 200,000 tokens and USD 15 input, USD 75 output, and USD 1.50 cached input per million tokens.
3. Select Bill splitter. Expect $1.95 and 0.44% of weekly quota.
4. Switch to Kanto Team Builder. Expect $4.28 and 1.11% of weekly quota. Changing approach leaves the values as displayed.
5. Clear the case and confirm the estimate disappears. Change harness and confirm the model details disappear until a new model is selected.
6. With a catalog fixture missing a price or quota rate, confirm the affected value shows Unavailable and the form remains usable.
