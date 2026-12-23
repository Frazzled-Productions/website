# Tasks

- [x] 1.1 (Deterministic zero-dependency property-test helper) Add `tests/property.ts` with seeded
      Mulberry32 PRNG, `Rng` helpers, `checkProperty` and `checkPropertyAsync`, printing exact seed,
      iteration index and input on failure. Verify: self-check test in `tests/invariants.test.ts`
      passes and `git diff package.json package-lock.json` is empty.
- [x] 1.2 (Pure logic invariant coverage across 500+ generated inputs) Add `tests/invariants.test.ts`
      covering `app/lib/guides.ts`, `app/lib/events.ts`, `app/lib/horizon-cycle.ts` and
      `app/sitemap.ts` with 500+ generated inputs per invariant. Verify: red-before-green run catches
      the three pre-existing bugs in `app/lib/guides.ts` (CRLF body line endings, unsafe markdown
      URL schemes, raw YAML/TypeError exceptions).
- [x] 1.3 (Guide markdown and parser safety invariants) Fix the three pure logic bugs in
      `app/lib/guides.ts`. Verify: `node --test tests/invariants.test.ts` passes all invariants in
      under two seconds.
- [x] 1.4 Run full local verification (`npm run check:node-version`, `npm run lint`,
      `npm run typecheck`, `npm test`, `npm run build`, em-dash check on diff and
      `openspec validate --all --strict`). Verify: all exit 0.
- [x] 1.5 Push branch, open PR targeting `main` referencing Reviewer, and verify CI checks are green
      (required checks gate the merge and are watched on the PR).
- [x] 1.6 (Unsafe or relative guide links fail the build; JSON-LD cannot close its script element) Address the review: `parseGuide` reports unsafe and
      relative link and image targets, JSON-LD escaping moves to `app/lib/json-ld.ts` and is tested there,
      and the sitemap order is checked against a fixed list rather than a copy of the comparator. Verify:
      the new link invariant fails before the `parseGuide` change, and `npm test` passes after it.
