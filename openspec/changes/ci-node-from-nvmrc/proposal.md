## Why

CI's `ci` job installs Node 20, which reached end of life on 30 April 2026, while `.nvmrc`, `engines`,
the deploy and the tests all use Node 24 (#12). The drift check that should catch this never runs in
CI, though its header says it does (#78), and it now also fails on `@types/node` `^26` (Dependabot #93,
merged 12 December) against `.nvmrc` 24. The baseline spec records both as current behaviour.

Refs #12, #78.

## What Changes

- `ci.yml`: the `ci` job uses `node-version-file: .nvmrc` and runs `npm run check:node-version` before
  `npm ci`. Actions are already on current majors (`checkout@v7`, `setup-node@v7`).
- `@types/node` back to `^24`, matching the Node 24 runtime (types for 26 describe APIs the site does
  not have). Dependabot ignores `@types/node` majors, so it follows `.nvmrc` by hand.
- `AGENTS.md` no longer calls the literal outstanding.
- The spec's "Where the drift check runs" now requires CI to run it; "The repo today" now passes.

## Impact

Workflow, `package.json`, lockfile (`@types/node` 26.6.11 to 24.19.4, `undici-types` with it), one
test. No page, copy or runtime change: the site is built and deployed on Node 24 by `deploy.yml`
already.

## Also touches

- Pages, privacy and analytics, support: no change, because only CI and type definitions change.

## Out of scope

- #12's other suggestions: pinning actions to SHAs, and `docs/plans/15-question.md`.
- Making `ci` a required check (a ruleset change, Fraser's).

## Removes

The `node-version: '20'` literal, and the baseline line saying no workflow runs the drift check.

## Clarifications

- 2026-12-14: none asked; issue #14's decision (`.nvmrc` is the home of record) already covers it.
