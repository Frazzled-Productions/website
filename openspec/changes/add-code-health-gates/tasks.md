# Tasks

## 1. Tests first

- [x] 1.1 (Dead code and duplication gates) Add "code health: Knip and jscpd gate every PR, with the debt
      on main ratcheted" to `tests/tooling-checks.test.ts`. Verify: fails on `main` (no workflow).

## 2. Build

- [x] 2.1 `.github/workflows/code-health.yml` calling `knip.yml` and `code-duplication.yml` pinned to
      `ca2a766`, `baseline-count: 46`, `knip-version: '6.56.2'`. Verify: `actionlint` exits 0; the new test passes.
- [x] 2.2 `knip.json` entries and `.knip-suppressions.json`. Verify: Knip exits 0 with "(11 suppressed)";
      adding an unused export to `app/lib/guides.ts` makes it exit 1.
- [x] 2.3 README "CI" section.
- [x] 2.4 (review) `knip.json` names each script entry point by path, not `scripts/*.mjs`; test "code
      health: knip.json names each entry point, so an orphan script is still reported". Verify: an
      unreferenced `scripts/orphan-probe.mjs` makes Knip exit 1 and the test fail.

## 3. Checks

- [x] 3.1 `npm run check:node-version`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- [x] 3.2 CI green on the PR, including both new jobs. Done: run 52479627397, Knip and duplication pass at 686bd6e.
