## ADDED Requirements

### Requirement: The App Store pages cannot disappear unnoticed

`required-routes.json` SHALL list the pages the shipped apps link to from the App Store
(`/roast-conductor/privacy`, `/roast-conductor/support`, `/loop-year/privacy`, `/loop-year/support`,
`/loop-year/terms`). `npm run check:routes`, part of `npm run lint`, SHALL fail and name each listed
route with no page under `app/`, and SHALL fail on an empty or malformed list (#30).

#### Scenario: A page renamed

- **WHEN** `app/loop-year/privacy` is renamed to `app/loop-year/privacy-policy`
- **THEN** `npm run lint` fails with "/loop-year/privacy has no page"

#### Scenario: Every page there

- **WHEN** every listed route has a page
- **THEN** the check prints "All 5 App Store pages exist." and exits 0

Source: `scripts/check-required-routes.mjs`, `required-routes.json`, `package.json` (`lint`, `check:routes`). Tests: `tests/tooling-checks.test.ts` "routes: ..." tests.
