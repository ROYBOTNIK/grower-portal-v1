# Grower Portal V1.0.3 Design System

## Direction

BRSM-branded fresh-produce operations portal: calm, clean, confident, presentation-grade, and mobile-first.

Big Red and Smiling Monkey are one packhouse/customer. Use BRSM as the short name.

The runtime starts at a separated launcher with two paths: BRSM / Packhouse and Grower. The guided presentation starts on the BRSM side, publishes a report, then shows the grower result.

Avoid customer-facing runtime wording such as `demo`, `mock`, `simulated`, `not real data`, `test data`, and `placeholder`. Keep safety language in docs and README files.

## Palette

- BRSM cherry: `#8C0410`
- BRSM red: `#D90D0D`
- BRSM peach: `#F2B885`
- BRSM rose: `#D9C1C1`
- BRSM black: `#0D0D0D`
- App accent green: `#064C32`
- Keep app backgrounds and cards mostly white for long phone sessions.
- Use saturated red sparingly for primary actions and new-report highlights.

## Components

- Cards use 8px radius, fine borders, and restrained shadows.
- Buttons have 44px minimum touch targets, clear focus rings, and subtle hover lift.
- Pills are compact and semantic: new, status, review, published, read.
- Report cards show report type, season year, publish date, status, filename, and primary action.
- Desktop sidebar can collapse/minimise and persists its state.
- PDF/report viewer opens repo-served PDFs and shows a clean operational empty state when no approved PDF is available.

## Navigation

- `/` is only the entry page.
- `Enter as Grower` opens login first; any username/password signs in for the static preview.
- Grower shell shows only Grower dashboard and Document library.
- BRSM shell shows dashboard, upload workflow, review queue, growers if needed, and activity/audit.
- No role switcher or grower account switcher appears inside either shell.
- Exit clears the session role and returns to `/`.
- Mobile grower navigation is fixed at the bottom for phone demos.
- Do not show V0 links or debug routes in the runtime UI.
- Do not show visible feature flags UI in the V1.0.3 customer-facing runtime.

## Boundaries

- Public preview data must be approved or sanitized.
- Feature flags may remain internal client-side state if needed, but are hidden from the customer-facing runtime.
- V0/archive links and internal route lists are not part of the V1 runtime UI.
- Pack Days should not appear in V1.0.3.
- Defect Loads should be presented as Receiving Reports.
- Use Receiving Report, Preliminary Sizer Report, and Preliminary Packout Report consistently.
