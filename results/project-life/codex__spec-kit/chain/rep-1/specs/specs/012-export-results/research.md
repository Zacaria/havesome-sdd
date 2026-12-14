# Research

- **Run source.** The existing runner list response contains configuration, terminal status, and result metrics. Keep the latest successful list snapshot in the browser so export uses the same rows and ordering as the list. A new endpoint or per-run detail requests would duplicate available data.
- **Cost source.** Reuse the application's actual USD cost calculation and round only when serializing. The visible cost uses currency formatting and two decimals, which loses precision for export.
- **File format.** Use a UTF-8 Blob and a download link triggered by the Export button. Use the exact header and RFC 4180 field escaping and record endings. Blank numeric values distinguish missing data from recorded zeros.
