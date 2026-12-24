## Why

The site's pure TypeScript modules (`app/lib/guides.ts`, `app/lib/events.ts`, `app/lib/horizon-cycle.ts`
and `app/sitemap.ts`) currently rely on hand-picked example tests. Example tests leave boundary,
unicode, formatting, path-traversal and XSS edge cases untested. Adding deterministic, zero-dependency
property/invariant tests exercises each pure logic contract across 500+ generated inputs per invariant
in under two seconds with reproducible seeds.

## What Changes

- **Zero-dependency property-test helper** (`tests/property.ts`): a seeded Mulberry32 PRNG and
  `checkProperty` / `checkPropertyAsync` runners (~55 lines) with zero external npm dependencies.
  Every failure prints the exact seed, iteration index and serialised generated input.
- **Deterministic pure logic invariant suite** (`tests/invariants.test.ts`): runs 500+ generated inputs
  per invariant covering `app/lib/guides.ts` (front-matter splitting, guide validation, CRLF/LF
  equivalence, path-traversal and invalid-input rejection, markdown HTML/URL XSS safety, link and
  HowTo step extraction, App Store and waitlist URL parameter isolation, JSON-LD and UTC date
  formatting), `app/lib/events.ts` (method, origin, UTF-8 byte boundary, allowlist, rate-limit, DB
  failure and privacy header invariants), `app/lib/horizon-cycle.ts` (grid alignment, on-canvas
  placement and waypoint geometry across long drift) and `app/sitemap.ts` (published visibility,
  ordering and live-domain URL invariants).
- **Pre-existing pure logic bugs caught by the invariants in `app/lib/guides.ts`**:
  1. `parseGuide` normalises CRLF (`\r\n`) line endings in the body, matching `splitFrontMatter`.
  2. `parseGuide` wraps malformed front-matter YAML and guards non-string field coercion so invalid
     inputs consistently throw `GuideError` instead of raw `YAMLParseError` or `TypeError`.
  3. `renderMarkdown` blocks unsafe link and image URL schemes (`javascript:`, `vbscript:`, `data:`,
     entity-obfuscated schemes, control-character prefixes and protocol-relative `//` URLs), rendering
     escaped plain text instead of executable `href`/`src` attributes. `parseGuide` reports each such
     target, and any relative one (`guides/x`, `./x`, `?q=1`) or `tel:`, as a `GuideError` problem, so
     a guide's build fails and names the link instead of losing it silently.
- **Shared JSON-LD escaping** (`app/lib/json-ld.ts`): `serialiseJsonLd` replaces the same inline
  escaping in `GuideArticle.tsx` and the sample recipe page, so the tests exercise the code the pages use.

## Impact

- New: `tests/property.ts`, `tests/invariants.test.ts`, `app/lib/json-ld.ts`.
- Changed: `app/lib/guides.ts` (three targeted pure-logic fixes); `app/components/GuideArticle.tsx` and
  `app/roast-conductor/sample-recipe/page.tsx` (call `serialiseJsonLd`; same output).
- `package.json` and `package-lock.json`: untouched (zero new dependencies).
- Production copy, routes and visual layout: unchanged.

## Also touches

- Existing test suite (`tests/*.test.ts`): unchanged; all existing tests continue to pass.
- Build and Cloudflare Worker bundle (`npm run build`, `npm run cf:build`): unaffected beyond the
  small safety guards in `app/lib/guides.ts`.
- Guide authors: a relative, `tel:` or unsafe link or image now fails the build. Every link in the current
  guides starts with `/`, so none is affected.

## Out of scope

- Browser/DOM E2E testing and React component rendering.
- Adding external fuzzing or property-testing npm packages.

## Removes

The two inline copies of the JSON-LD `<` escaping, replaced by `serialiseJsonLd`.
