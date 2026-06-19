# Data Model - V1 Demo

The V1 demo uses mock JavaScript objects plus `localStorage` for browser persistence.

Current model:

- organisations
- growers
- metrics
- reports with `Draft`, `Review`, and `Published` status
- feature flags
- audit events
- simulated notifications

Grower visibility is filtered by organisation, assigned grower, published status, and enabled feature flags. This is a demo model only; production must enforce the same rules in the backend.
