## ADDED Requirements

### Requirement: Deterministic zero-dependency property-test helper

`tests/property.ts` SHALL provide a deterministic seeded PRNG (`mulberry32`) and synchronous and
asynchronous property runners (`checkProperty`, `checkPropertyAsync`) using no external npm
dependencies. When any iteration fails, the thrown error SHALL include the exact seed, iteration
index and serialised input so the failure can be reproduced directly.

#### Scenario: Reproducible failure diagnostics
- **WHEN** a property fails on iteration `k` under seed `s` for generated input `x`
- **THEN** `checkProperty` throws an error whose message contains `seed=s`, `iteration k` and the
  serialised value of `x`, and rerunning with seed `s` reproduces the exact same input on iteration `k`

### Requirement: Pure logic invariant coverage across 500+ generated inputs

`tests/invariants.test.ts` SHALL verify the pure logic contracts of `app/lib/guides.ts`,
`app/lib/events.ts`, `app/lib/horizon-cycle.ts` and `app/sitemap.ts` across at least 500 generated
inputs per invariant in a deterministic run under `npm test`. A check whose whole input set is smaller
(`sendEvent`, which takes only the allowed event names; the scan of the JSON-LD scripts in `app/`)
SHALL cover that whole set instead.

#### Scenario: Full invariant suite passes deterministically
- **WHEN** `npm test` runs `tests/invariants.test.ts`
- **THEN** every generated-input invariant completes 500+ iterations, and every smaller input set is
  covered in full, with zero failures and deterministic results

### Requirement: Guide markdown and parser safety invariants

`parseGuide` in `app/lib/guides.ts` SHALL accept valid guides with either LF or CRLF line endings
equivalently and SHALL throw `GuideError` (never uncaught `YAMLParseError` or `TypeError`) for
malformed YAML, non-string fields, path-traversal slugs or invalid metadata. `renderMarkdown` SHALL
neutralise unsafe link and image URL schemes (`javascript:`, `vbscript:`, `data:`, entity-encoded
schemes, control characters and protocol-relative `//` targets) in addition to escaping raw HTML.

#### Scenario: CRLF guide matches LF guide
- **WHEN** a valid guide document has its line endings converted from `\n` to `\r\n`
- **THEN** `parseGuide` returns the same parsed `Guide` result as for `\n`

#### Scenario: Unsafe markdown link or image URL
- **WHEN** `renderMarkdown` renders a link or image with a `javascript:`, `data:`, `vbscript:` or
  HTML-entity-obfuscated scheme
- **THEN** the rendered HTML contains no `href=` or `src=` attribute for that target and escapes any
  raw HTML in its text

### Requirement: Unsafe or relative guide links fail the build

`parseGuide` SHALL report every link or image target that is not a `/path`, a `#section`, an http(s) URL
or (links only) a `mailto:` address as a `GuideError` problem naming the target.

#### Scenario: Unsafe or relative link in a guide
- **WHEN** `parseGuide` reads a guide whose body has a link or image to `javascript:alert(1)`, `guides/x`
  or `./x`
- **THEN** it throws a `GuideError` with one problem per such target, naming the target

### Requirement: JSON-LD cannot close its script element

Every JSON-LD script in `app/` SHALL be written with `serialiseJsonLd`, whose output contains no `<` and
parses back to the same data.

#### Scenario: Hostile text in JSON-LD
- **WHEN** a guide's title or description contains `</script>`
- **THEN** the serialised JSON-LD contains no `<`, and parsing it gives back the same text

Source: `tests/property.ts`, `tests/invariants.test.ts`, `app/lib/guides.ts`, `app/lib/json-ld.ts`. Tests: `tests/invariants.test.ts` (`npm test`).
