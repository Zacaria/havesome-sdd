# Export finished runs as CSV

## Summary

Add an **Export** button next to **Compare** on the runs list. It downloads `runs.csv` with one row per `done` or `failed` run in list order, regardless of which runs are checked for comparison.

## Implementation

- Use the latest successfully loaded `/api/runs` response, so the CSV reflects the same snapshot as the list. Generate the download in the browser using a UTF-8 CSV Blob. Keep Export disabled until that snapshot contains at least one finished run.
- Write this exact header, with no byte order mark:

  ```csv
  id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd
  ```

- Read case, harness, approach, and model from `config`, test counts from `result.tests`, token counts and duration from `result.cost`, and the remaining fields from the run record. Write raw numeric values, including zero, and leave missing values blank.
- Use CRLF record endings. Quote fields containing commas, quotes, or line breaks, and escape embedded quotes by doubling them.

## Verification

- Export a mixed list with done, failed, and in-progress runs. Verify the exact header, column order, and one row per finished run. Change the comparison selection and verify the CSV stays the same.
- Parse the downloaded file to verify that special characters round-trip, missing metrics produce empty cells, and zero values are preserved.
- Verify that Export is disabled while the list loads and when it contains no finished runs, then becomes available after a poll returns a finished run.
