# Deployment - V1.0.3 Guided Preview

## Local

```bash
npm test
npm run build
npm run dev
```

Open `http://localhost:5173` unless the dev server prints another port.

## GitHub Pages

Push `output_repo/grower-portal-v1/` as the product repo. Do not publish the workspace root unless intentionally versioning the internal agent workspace.

The included GitHub Actions workflow:

1. checks out the repo
2. sets up Node
3. runs `npm test`
4. runs `npm run build`
5. uploads `dist/`
6. deploys to GitHub Pages

Current target repo:

```text
https://github.com/ROYBOTNIK/grower-portal-v1
```
