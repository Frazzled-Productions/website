## MODIFIED Requirements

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
- **WHEN** the check runs on `main` after this change
- **THEN** it exits 0: `ci.yml` uses `node-version-file: .nvmrc` and `@types/node` is `^24`

Source: `scripts/check-node-version-drift.mjs:19-67`, `AGENTS.md` ("Node major"). Tests: `tests/tooling-checks.test.ts` "drift: ..." tests.

### Requirement: Where the drift check runs

CI's `ci` job SHALL install the Node major from `.nvmrc` and run `npm run check:node-version` before
`npm ci`, so a pull request that contradicts `.nvmrc` fails CI. `npm run lint` SHALL NOT include it.

#### Scenario: A pull request with a new literal
- **WHEN** a PR adds `node-version: 22` to a workflow
- **THEN** the `ci` job fails at the drift check, before the install

#### Scenario: A major bump of the types
- **WHEN** a PR moves `@types/node` to `^26` while `.nvmrc` says 24
- **THEN** the `ci` job fails at the drift check, and Dependabot no longer opens such a PR on its own

Source: `.github/workflows/ci.yml` (`ci` job), `.github/dependabot.yml` (npm `ignore`). Tests: `tests/tooling-checks.test.ts` "ci: the ci job runs the drift check before npm ci, on the Node major from .nvmrc".
