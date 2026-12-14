# Tasks

## 1. Tests first

- [x] 1.1 (Where the drift check runs) Add "ci: the ci job runs the drift check before npm ci, on the
      Node major from .nvmrc" to `tests/tooling-checks.test.ts`. Verify: fails on `main`'s `ci.yml`.

## 2. Build

- [x] 2.1 `ci.yml`: `node-version-file: .nvmrc`, `npm run check:node-version` before `npm ci`. Verify:
      the new test passes.
- [x] 2.2 `@types/node` `^24`, lockfile, Dependabot ignore. Verify: `npm run check:node-version` exits 0;
      `npm run typecheck` passes on Node 24.

## 3. Checks

- [x] 3.1 `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run cf:build` on Node 24.
- [ ] 3.2 CI green on the PR; after merge, the deploy succeeds and the site returns 200.
