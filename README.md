# Grower Portal V1

Static V1 MVP portal for Grower Portal. This is a demo only: all data is synthetic, all state is browser-local, and no email, SMS, file download, authentication, or backend call is real.

## Run locally

```bash
npm test
npm run build
npm run dev
```

Open the URL printed by the dev server, usually `http://localhost:5173`.

## V1 workflow

- Simulated login/account switcher for packhouse admin and grower views.
- Admin dashboard, grower onboarding list, feature flags, upload metadata capture, and report queue.
- Draft -> review -> published report workflow.
- Published reports appear only in the assigned grower's dashboard/library when feature flags allow.
- Grower report detail view with simulated view/download actions.
- Audit log and email/SMS notification simulation with safe message bodies.

## GitHub Pages

This repo is ready for GitHub Pages preview once pushed to a GitHub repository with Pages enabled for GitHub Actions.

```bash
npm test
npm run build
```

The workflow in `.github/workflows/pages.yml` uploads `dist/` and deploys it with `actions/deploy-pages`.

## Mocked parts

- Authentication and roles.
- Organisation/grower tenancy enforcement.
- Private report storage and previews.
- Authenticated downloads.
- Email/SMS sending.
- Durable audit events.
- MCP ingestion.

Production must replace browser-local state with managed auth, server-side access control, private storage, immutable audit events, safe notifications, and governed draft-only MCP ingestion.
