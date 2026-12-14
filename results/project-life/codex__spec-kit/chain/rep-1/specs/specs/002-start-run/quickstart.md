# Validate Start a run

1. Run `./start.sh` with a runner available at `RUNNER_URL` (defaults to
   `http://localhost:8000`). Open `http://localhost:3000`.
2. Select **New run**. Choose each harness and verify that the model picker
   shows its active models. Changing harness clears the previous model.
3. Enter a unique label and choose each required field. Select **Start run**.
   Verify the app returns to All runs and shows the new run.
4. With a runner fixture that rejects a valid submission, verify the form
   displays the fixture's refusal reason and retains every entry. Restore
   acceptance and submit again.
5. With a runner fixture that fails a catalog request, verify the page
   offers a retry and prevents submission until choices are available.
