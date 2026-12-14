## Why

The shipped apps link to five pages on this site from App Store Connect (privacy, support and Loop Year's
terms). Nothing stops a rename or deletion from breaking them, and Apple rejects or pulls apps with dead
privacy or support links (#30).

Refs #30.

## What Changes

- `required-routes.json` lists the five routes, with why.
- `scripts/check-required-routes.mjs` (`npm run check:routes`, now part of `npm run lint`) fails and names any
  listed route without a page under `app/`.
- `AGENTS.md`: renaming one needs a redirect and Fraser's approval.

## Impact

Tooling only: no page, copy or runtime change. CI's `ci` job runs `npm run lint`, so it runs the check.

## Also touches

- Pages, privacy, analytics, deploy: no change.

## Out of scope

The uptime monitor #30 also asks for: it needs Fraser to sign up to a service.

## Removes

Nothing, because this only adds a check.

## Clarifications

- 2026-12-14: none asked; the route list is what the apps' App Store listings use (Roast Conductor privacy and
  support; Loop Year privacy, support and terms from the 18 Dec submission pack).
