# Security Baseline - V1 Demo

This static site is a demo portal only.

Rules for this repo:

- mock data only
- no real grower names or reports
- no credentials, API keys, or production endpoints
- no private documents
- no actual email or SMS sending
- no production-readiness claims

Production requirements:

- managed authentication
- MFA for admin users
- organisation and grower tenancy
- backend authorization for every report
- private document storage
- authenticated or signed downloads
- immutable audit events
- report versioning and supersede workflow
- notification consent and safe message bodies
- governed MCP ingestion that creates drafts only

Frontend feature flags and filters are not security controls.
