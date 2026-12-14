# Verify Run Failure Alerts

1. Run the existing runner and start the app with `./start.sh`.
2. View a list containing a historical failure and an active run. Confirm that there is no alert on first sight of the historical failure.
3. Switch to Settings and let the active run fail. Verify that its alert appears on the next successful status check and that Open run links to the matching detail page.
4. Follow the link and reload. Confirm the alert is still present.
5. Dismiss the alert, navigate to another app page, and reload. Confirm it remains dismissed, including after reopening the app.
6. Trigger two eligible failures together. Confirm that each can be opened and dismissed independently.
7. Temporarily interrupt status updates. Verify that an alert already shown stays available and detection resumes when updates return.
