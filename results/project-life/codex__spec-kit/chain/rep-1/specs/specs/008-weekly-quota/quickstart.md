# Validate Weekly Harness Quota

Run `./start.sh` with the runner available and open `/runs/new`. Select a harness before choosing a case or model and confirm that the usage matches the runner. Switch harnesses and confirm that the percentage follows the selection.

With a controlled runner, set current usage to 85% and choose configurations estimated at 5% and above 5%. The first passes the quota check. The second disables Start run and displays the reason, and a direct submission returns HTTP 409.

Raise usage after the page preview and submit. Confirm that the server refuses a now-over-limit start without forwarding it. Simulate a missing quota entry or estimate and confirm the page explains the failure and the server returns HTTP 503.

With 85% used, submit two simultaneous requests estimated at 5% each. With the first queued, the second is refused. Reported usage still shows 85% until the runner counts completed usage.
