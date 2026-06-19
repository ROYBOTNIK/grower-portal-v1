# AGENTS.md — Output Repo

This repository is the active deployable V1 demo for Grower Portal.

## Rules

- Mock data only.
- No secrets.
- Keep it runnable with `npm test`, `npm run build`, and `npm run dev`.
- Do not introduce external dependencies unless the workspace stage explicitly calls for it.
- Keep GitHub Pages compatibility.
- Maintain the demo-only banner.
- Any production security claim must be clearly marked as design/future work unless implemented.

## Main files

- `index.html`
- `assets/demo-data.js`
- `assets/portal-service.js`
- `assets/app.js`
- `assets/styles.css`
- `tests/smoke.test.js`
- `scripts/build-static.js`

## Main workflow

Admin creates a mock report -> saves draft -> sends to review -> publishes -> assigned grower sees it in their library.
