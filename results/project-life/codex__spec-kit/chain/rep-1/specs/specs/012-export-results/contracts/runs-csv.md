# Runs CSV Download

Click Export on the runs list to download `runs.csv` as `text/csv;charset=utf-8`. The file uses CRLF record endings and RFC 4180 field quoting and escaping.

```csv
id,label,case,harness,approach,model,status,tests_passed,tests_total,input_tokens,output_tokens,cached_tokens,duration_s,cost_usd
```

All Done and Failed rows in the latest loaded list are included in list order. Compare selection has no effect. If no rows are eligible, Export displays “No finished runs to export.” and does not download a file.
