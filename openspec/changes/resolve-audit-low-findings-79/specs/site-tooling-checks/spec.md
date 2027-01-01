## MODIFIED Requirements

### Requirement: Everything else must restate the major exactly

With a bare major `N`, the drift check SHALL require `package.json` `engines.node` to be exactly
`N.x` and `devDependencies["@types/node"]` exactly `^N`; in every `.yml` or `.yaml` file in
`.github/workflows/`, no line containing `node-version:` (comments included), no `node-version-file:`
pointing to anything other than `.nvmrc`, and no `actions/setup-node` step omitting
`node-version-file: .nvmrc`; and at least one "Node.js <digits>" in `README.md`, every one of them
`N`.

#### Scenario: All in step
- **WHEN** `.nvmrc` is `24`, engines `24.x`, types `^24`, every workflow `actions/setup-node` step uses `node-version-file: .nvmrc` and the README says "Node.js 24"
- **THEN** it prints "Node major 24 is stated consistently in .nvmrc, package.json, the workflows and README.md." and exits 0

#### Scenario: A range or a missing field
- **WHEN** engines is `>=24`, `24` or absent, or the types are `~24`, `24` or absent
- **THEN** each is reported with the value found and the value expected

#### Scenario: A literal in a workflow
- **WHEN** a workflow line holds `node-version:`, even in a comment
- **THEN** it is reported as `<path>:<line> hardcodes a node-version literal; use "node-version-file: .nvmrc" instead.`; a file not ending `.yml` or `.yaml` is not read

#### Scenario: A non-.nvmrc node-version-file in a workflow
- **WHEN** a workflow sets `node-version-file: package.json` or `node-version-file: .node-version`
- **THEN** the drift check exits 1 and reports the file and line number

#### Scenario: An actions/setup-node step omitting node-version-file
- **WHEN** a workflow step uses `actions/setup-node` without `node-version-file: .nvmrc`
- **THEN** the drift check exits 1 and reports the file and line number of that step

#### Scenario: The repo today
- **WHEN** the check runs on `main` after this change
- **THEN** it exits 0: all workflows use `node-version-file: .nvmrc` and `@types/node` is `^24`

### Requirement: Where the drift check runs

CI's `ci` job SHALL install the Node major from `.nvmrc` and run `npm run check:node-version` right
after `npm ci` (before `npm run lint`), so the script parses workflow YAML with the `yaml` package
and fails CI on any contradiction with `.nvmrc`. `npm run lint` SHALL NOT include it.

#### Scenario: A pull request with a new literal
- **WHEN** a PR adds `node-version: 22` or `"node-version": 20` to a workflow
- **THEN** the `ci` job fails at the drift check, before lint or build

### Requirement: The README tree matches app/

The structure check SHALL read the first fenced block after `## Project structure` as a tree indented
two spaces per level, where a line's first word is the name and a trailing slash marks a folder. It
SHALL ignore `.DS_Store` entries when walking `app/` and SHALL exit 1, listing every problem, when a
named path does not exist, a trailing slash disagrees with the path, or any other file or folder
under `app/` is not named. Outside `app/` it SHALL check existence only.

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

#### Scenario: macOS Finder creates .DS_Store under app/
- **WHEN** `app/.DS_Store` or `app/components/.DS_Store` exists on disk and is not listed in the README tree
- **THEN** the structure check ignores `.DS_Store` and exits 0
