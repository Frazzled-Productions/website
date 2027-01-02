## Why

Issue #79 tracked the remaining Low findings from the 2 November 2026 repository audit (filed at
`3c6ba06`). Several items have since landed (`allow_auto_merge` is enabled, `npm test` and 23 test
files run in CI, `check:node-version` runs before `npm ci` in CI per #78, and the privacy policies
dropped `"only data"` and main-section `"anonymous"` RevenueCat ID wording per #55 and #126). Six
concrete code and copy defects remain on `origin/main`:

1. `app/loop-year/support/page.tsx` has no backup warning for moving blankets to a new iPhone.
2. `app/roast-conductor/support/page.tsx` does not explain under "My menus have disappeared" that
   plans under "Shared with you" vanish when the organiser stops sharing, deletes the menu, or when
   the reader signs out of iCloud.
3. `app/roast-conductor/support/page.tsx` still lists `(fan, conventional or gas)` unconditionally,
   whereas `roast-conductor` `CookRegion.ovenTypes` offers gas mark in the UK edition only (US and
   Canada offer convection and conventional, as US gas ovens are set in degrees).
4. `app/roast-conductor/support/page.tsx` still states an absolute "sends data off your devices for
   one reason" claim that omits optional PostHog EU product analytics and Sentry EU crash reports.
5. `app/roast-conductor/privacy/page.tsx` and `app/loop-year/privacy/page.tsx` still call
   RevenueCat's persistent random identifier "RevenueCat's anonymous App User ID" in their PostHog
   sections, contradicting the next sentence ("the same random ID") and the RevenueCat sections.
6. `scripts/check-node-version-drift.mjs` only checks `node-version:` lines (missing non-`.nvmrc`
   `node-version-file:` targets and `actions/setup-node` steps that omit `node-version-file`),
   `scripts/check-readme-structure.mjs` fails when macOS Finder drops `.DS_Store` inside `app/`,
   and `app/roast-conductor/sample-recipe/page.tsx` duplicates the visible heading and prep/cook
   times as separate literals from its schema.org JSON-LD.

Closes #79.

## What Changes

- `app/loop-year/support/page.tsx`: add the backup transfer sentence matching Loop Year's in-app
  help (`HelpQuestion.swift`) under "Do I need an account? Where are my blankets kept?".
- `app/roast-conductor/support/page.tsx`: add a "Shared with you" paragraph under "My menus have
  disappeared. What do I do?", clarify UK vs US-edition oven types under "Can I change a time or
  temperature?", and replace the absolute "for one reason" sentence with accurate wording covering
  RevenueCat, optional PostHog EU analytics, and anonymous Sentry EU crash reports.
- `app/components/AppAnalyticsPrivacySection.tsx`, `app/roast-conductor/privacy/page.tsx`, and
  `app/loop-year/privacy/page.tsx`: extract the shared PostHog EU product analytics and RevenueCat
  purchase events section and change "RevenueCat's anonymous App User ID" to "RevenueCat's random
  App User ID" so neither policy calls a persistent ID anonymous or duplicates the section.
- `app/lib/sample-recipe.ts` and `app/roast-conductor/sample-recipe/page.tsx`: derive the visible
  heading, timing summary, and schema.org JSON-LD from one typed pure module while keeping the
  emitted JSON-LD byte-for-byte identical to the Roast Conductor fixture.
- `scripts/check-node-version-drift.mjs`, `.github/workflows/ci.yml`, and `AGENTS.md`: parse every
  `.github/workflows/*.{yml,yaml}` file with the `yaml` package (`parseDocument` and `LineCounter`)
  right after `npm ci`, rejecting any `node-version:` line or quoted `node-version` key in `with`,
  any `node-version-file` in `with` pointing anywhere other than `.nvmrc`, and any
  `actions/setup-node` step omitting `with.node-version-file: .nvmrc`.
- `scripts/check-readme-structure.mjs`: ignore `.DS_Store` entries when walking `app/`.
- `README.md`: list `app/components/AppAnalyticsPrivacySection.tsx` and `app/lib/sample-recipe.ts`
  in the Project structure tree.

## Impact

Updates support and privacy copy, extracts a small pure sample-recipe module, hardens two build
check scripts, and adds unit and seeded property tests. No routes, URLs, metadata, or live JSON-LD
payload shapes change.

## Also touches

- `tests/tooling-checks.test.ts`, `tests/roast-conductor-support.test.ts`,
  `tests/loop-year-privacy.test.ts`, and `tests/sample-recipe.test.ts`.

## Out of scope

- Repository settings (`allow_auto_merge` is already `true` on GitHub).
- Changing `app/koinori/privacy/page.tsx` (owned jointly with `koinori.com/privacy` and not part of
  the 2 November 2026 audit).
- Changing the `"Anonymous Analytics"` in-app toggle name or anonymous Sentry crash report wording
  (neither uses a persistent ID).

## Removes

- The absolute "sends data off your devices for one reason" wording in Roast Conductor support.
- The "anonymous App User ID" wording in the PostHog purchase paragraphs of both app privacy
  policies.
- Separate hardcoded heading and duration literals in `app/roast-conductor/sample-recipe/page.tsx`.
