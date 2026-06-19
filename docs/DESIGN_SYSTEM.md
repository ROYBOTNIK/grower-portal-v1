# Grower Portal V1.0.1 Design System

## Direction

Premium fresh-produce operations portal: calm, clean, confident, and mobile-first.

The demo starts at a separated launcher. Grower and Packhouse Admin are distinct paths; changing path requires Exit demo back to `/`.

## Palette

- Deep orchard green: `#174f38`
- Orchard shadow: `#0f3928`
- Soft leaf green: `#6ea878`
- Warm cream: `#fffdf7`
- Light mist: `#eef5f0`, `#f6faf7`
- Harvest gold accent: `#b8832d`
- Restrained fruit red: `#b64635`

## Components

- Cards use 8px radius, fine borders, and soft green-tinted shadows.
- Buttons have 44px minimum touch targets, clear focus rings, and subtle hover lift.
- Pills are rounded, compact, and semantic: new, status, demo notice, and marketable percentage.
- Report cards show report type, season, publish date, version, status, and primary action.

## Navigation

- `/` is only the Demo Entry Page.
- Grower shell shows only Grower dashboard and Document library.
- Admin shell shows only Admin dashboard, Upload workflow, Growers, Feature flags, and Audit log.
- No role switcher or grower account switcher appears inside either shell.
- Exit demo clears the demo session role and returns to `/`.
- Mobile grower navigation is fixed at the bottom for phone demos.

## Boundaries

- Demo data is synthetic only.
- Feature flags remain client-side preview state in V1.
- V0/archive links and internal route lists are not part of the V1 runtime UI.
