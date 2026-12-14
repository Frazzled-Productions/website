# Tasks

- [x] 1.1 (The App Store pages cannot disappear unnoticed) Tests in `tests/tooling-checks.test.ts`: all present,
      one renamed, empty and malformed lists, and the real list. Verify: they pass; with
      `app/loop-year/terms` moved away, `npm run check:routes` exits 1 naming it.
- [x] 1.2 Lint, typecheck, tests, build, cf:build, smoke.
- [x] 1.3 CI green; after merge the deploy succeeds and the site returns 200 (the required checks gate the
      merge; the live check is recorded on the PR).
