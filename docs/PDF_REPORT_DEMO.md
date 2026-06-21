# PDF Report Guidance

## Purpose

V1.0.3 should show PDF-backed reports in the portal without introducing confidential grower documents or unapproved customer files.

## Preferred Folder

```text
public/reports/
```

Use this folder for approved or sanitized presentation PDFs. A manifest can live here if the implementation needs stable labels, report types, seasons, growers, and filenames.

## Legacy Compatibility

Existing `public/demo-reports/` files may be read for compatibility, but do not show the word `demo` in runtime UI.

Some existing filenames appear to include real customer/grower details. Before publishing to GitHub Pages, confirm those files are approved for the target preview or replace them with sanitized presentation files.

## Required Behavior

- If one or more approved PDFs are present, list them and let BRSM/grower users preview or download them from the report flow.
- If no approved PDF exists, show a clean operational empty state.
- Use iframe/object/embed or another static-site safe viewer.
- Provide open/download fallback.
- Keep phone viewing usable.
- Never fetch PDFs from production endpoints.
- Never commit real grower reports, private packhouse files, API keys, or credentials.

## Naming

Use generic presentation-safe names such as:

```text
brsm-receiving-report-2026.pdf
brsm-preliminary-sizer-report-2026.pdf
brsm-preliminary-packout-report-2026.pdf
```

Do not include real grower, orchard, block, or shipment identifiers.
