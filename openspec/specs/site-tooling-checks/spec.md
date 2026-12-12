# site-tooling-checks Specification

## Purpose

The two repo checks that keep the website's own records honest: the Node version drift check
(`scripts/check-node-version-drift.mjs`, `npm run check:node-version`) and the README structure check
(`scripts/check-readme-structure.mjs`, `npm run check:structure`, run by `npm run lint`). This is a
baseline of behaviour in the repo snapshot of 12 December 2026, written from code and tests on 12
December 2026 (ops #383). It records what is true today, not what should be. Tests:
`tests/tooling-checks.test.ts` (`npm test`), which run each real script in a throwaway folder.

## Requirements

### Requirement: .nvmrc is the home of record for the Node major

The drift check SHALL read `.nvmrc` from the folder it runs in and stop at once, exit 1, with
`.nvmrc must hold a bare major version, found "<value>".` unless the trimmed file is digits only.

#### Scenario: A version that is not a bare major
- **WHEN** `.nvmrc` holds `v24`, `24.1`, `lts/*` or nothing
- **THEN** the check exits 1 with that one message and checks nothing else

Source: `scripts/check-node-version-drift.mjs:13-17`. Tests: `tests/tooling-checks.test.ts` "drift: .nvmrc must be a bare major".

### Requirement: Everything else must restate the major exactly

With a bare major `N`, the drift check SHALL require `package.json` `engines.node` to be exactly
`N.x` and `devDependencies["@types/node"]` exactly `^N`; no line containing `node-version:` in any
`.yml` or `.yaml` file in `.github/workflows/`, comments included; and at least one "Node.js <digits>"
in `README.md`, every one of them `N`.

#### Scenario: All in step
- **WHEN** `.nvmrc` is `24`, engines `24.x`, types `^24`, the workflows use `node-version-file: .nvmrc` and the README says "Node.js 24"
- **THEN** it prints "Node major 24 is stated consistently in .nvmrc, package.json, the workflows and README.md." and exits 0

#### Scenario: A range or a missing field
- **WHEN** engines is `>=24`, `24` or absent, or the types are `~24`, `24` or absent
- **THEN** each is reported with the value found and the value expected

#### Scenario: A literal in a workflow
- **WHEN** a workflow line holds `node-version:`, even in a comment
- **THEN** it is reported as `<path>:<line> hardcodes a node-version literal; use "node-version-file: .nvmrc" instead.`; a file not ending `.yml` or `.yaml` is not read

#### Scenario: The repo today
- **WHEN** the check runs on this snapshot
- **THEN** it exits 1 for `.github/workflows/ci.yml:21` (`node-version: '20'`), the literal AGENTS.md calls outstanding (issue #14, `docs/plans/14-question.md`)

Source: `scripts/check-node-version-drift.mjs:19-67`, `.github/workflows/ci.yml:21`, `AGENTS.md` ("Node major"). Tests: `tests/tooling-checks.test.ts` "drift: ..." tests.

### Requirement: The drift check reports every problem at once

The drift check SHALL list every problem under "Node version drift detected:", end with ".nvmrc is the
home of record, so change the files listed above to agree with it." and exit 1. With no problem it
SHALL print one line naming the major and exit 0.

#### Scenario: Several problems
- **WHEN** engines, types and the README all name 22 while `.nvmrc` is 24
- **THEN** all three are listed in one run, between the heading and the closing line

#### Scenario: Nothing wrong
- **WHEN** every file agrees with `.nvmrc`
- **THEN** the only output is the one success line

Source: `scripts/check-node-version-drift.mjs:69-76`. Tests: `tests/tooling-checks.test.ts` "drift: every problem is listed at once", "drift: everything agreeing".

### Requirement: Where the drift check runs

The drift check SHALL run only when someone runs `npm run check:node-version`: no workflow runs it and
`npm run lint` does not include it, although the script's header says CI runs it before the install.

#### Scenario: A pull request with a new literal
- **WHEN** a PR adds `node-version: 22` to a workflow
- **THEN** no CI job fails for it

Source: `package.json` (`check:node-version`, `lint`), `.github/workflows/ci.yml:16-42`, `scripts/check-node-version-drift.mjs:2-4`.

### Requirement: The README tree matches app/

The structure check SHALL read the first fenced block after `## Project structure` as a tree indented
two spaces per level, where a line's first word is the name and a trailing slash marks a folder. It
SHALL exit 1, listing every problem, when a named path does not exist, a trailing slash disagrees with
the path, or any file or folder under `app/` is not named. Outside `app/` it SHALL check existence only.

#### Scenario: A new component not added to the README
- **WHEN** `app/new/thing.tsx` exists and the tree does not name it
- **THEN** both `app/new` and `app/new/thing.tsx` are reported as missing from the README tree

#### Scenario: A deleted file still listed
- **WHEN** the tree names `app/gone.tsx` or `public/` and neither exists
- **THEN** each is reported as in the README tree but not existing

#### Scenario: Files outside app/
- **WHEN** `lib/unlisted.ts` exists and the tree does not name it
- **THEN** nothing is reported for it

#### Scenario: A malformed tree
- **WHEN** a line is indented by an odd number of spaces, or the README has no such section
- **THEN** the script throws and exits 1 with a message naming the problem

#### Scenario: A matching tree
- **WHEN** every path named exists and everything under `app/` is named
- **THEN** it prints `README "Project structure" block matches app/.` and exits 0

#### Scenario: Part of lint
- **WHEN** `npm run lint` runs (as CI's `ci` job does)
- **THEN** the structure check runs after ESLint, so a stale tree fails CI

Source: `scripts/check-readme-structure.mjs:19-114`, `package.json` (`lint`, `check:structure`), `.github/workflows/ci.yml:24`. Tests: `tests/tooling-checks.test.ts` "structure: ..." tests.
