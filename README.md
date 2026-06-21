# BRSM Grower Portal V1

Static V1.0.3 guided BRSM report publication flow for Grower Portal. Runtime copy is presentation-oriented; this repo remains a static preview with browser-local state and no backend calls.

## Run locally

```bash
npm test
npm run build
npm run dev
```

Open the URL printed by the dev server, usually `http://localhost:5173`.

## V1.0.3 workflow

- Isolated entry with BRSM / Packhouse and Grower paths.
- BRSM dashboard cards for Receiving, Preliminary Sizer, and Preliminary Packout reports.
- Curated repo-served PDF selector using approved presentation files from `public/reports/`.
- Submit for Review and Publish workflow for the three pilot report types.
- A queued Preliminary Packout Report becomes visible in the grower portal after publish.
- Grower report detail view opens PDFs in the portal with open/download fallback.
- Activity log and safe availability notices.

## GitHub Pages

This repo is ready for GitHub Pages preview once pushed to a GitHub repository with Pages enabled for GitHub Actions.

```bash
npm test
npm run build
```

The workflow in `.github/workflows/pages.yml` uploads `dist/` and deploys it with `actions/deploy-pages`.

## Static-preview parts

- Authentication and roles.
- Organisation/grower tenancy enforcement.
- Private report storage and previews.
- Authenticated downloads.
- Email/SMS sending.
- Durable audit events.
- MCP ingestion.

Production must replace browser-local state with managed auth, server-side access control, private storage, immutable audit events, safe notifications, and governed draft-only MCP ingestion.
