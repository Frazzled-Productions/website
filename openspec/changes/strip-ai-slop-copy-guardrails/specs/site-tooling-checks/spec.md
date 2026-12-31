## ADDED Requirements

### Requirement: Public copy gate blocks QA-meta and AI-slop leakage
`scripts/check-public-copy.mjs` (`npm run check:copy`) SHALL scan all public pages, layouts, components, copy-bearing `app/lib/` modules (including `app/lib/affiliate-resources.ts`), and markdown guides, exiting 1 if customer-facing copy contains internal QA/process leakage, code identifiers such as `unitKind`, AI-slop marketing cliches, or privacy engineering jargon outside `/privacy`.

#### Scenario: Internal QA meta-talk appears in shopping guide data
- **WHEN** `app/lib/affiliate-resources.ts` or any public page includes "Every link goes straight to its verified UK product page." or "apples-to-apples"
- **THEN** `npm run check:copy` exits 1 naming the offending file and banned phrase

#### Scenario: Privacy engineering jargon appears outside /privacy
- **WHEN** a shopping guide or component mentions "cookieless" or "zero-PII" while `/privacy` describes privacy practices
- **THEN** `npm run check:copy` exits 1 for the non-privacy file and allows `/privacy`

### Requirement: Affiliate disclosures are strictly one sentence and at most 160 characters
`scripts/check-public-copy.mjs` SHALL exit 1 if any affiliate disclosure string or JSX disclosure block on a non-privacy public page contains more than 1 sentence, more than 1 paragraph, or more than 160 characters.

#### Scenario: Bloated multi-sentence affiliate disclosure is added
- **WHEN** a kit component renders a two-sentence or concatenated multi-clause affiliate disclosure exceeding 1 sentence or 160 characters
- **THEN** `npm run check:copy` exits 1 reporting the sentence count or character limit violation

#### Scenario: Concise one-sentence affiliate disclosure renders
- **WHEN** `/roast-conductor/kit` and `/loop-year/supplies` render a single plain-English disclosure sentence of 160 characters or fewer
- **THEN** `npm run check:copy` and unit tests pass
