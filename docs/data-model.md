# Data Model - V1.0.3 Guided Preview

The V1.0.3 static preview uses JavaScript objects plus `localStorage` for browser persistence.

Current model:

- organisations
- growers
- metrics
- report file manifest entries under `public/reports/`
- reports with `Draft`, `Review`, and `Published` status
- audit events
- availability notices

Grower visibility is filtered by organisation, assigned grower, published status, and report category availability. Production must enforce the same rules in the backend.
