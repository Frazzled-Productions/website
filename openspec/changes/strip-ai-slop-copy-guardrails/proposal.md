## Why
Public shopping guides on `/roast-conductor/kit` and `/loop-year/supplies` carried a multi-sentence affiliate disclosure banner and leaked internal QA rules and AI-slop filler (such as "Every link goes straight to its verified UK product page.", "apples-to-apples comparisons separating single tools from full sets", "Equal first-class starter kits", and "never a single-colour bulk pack"). Meanwhile, `scripts/check-public-copy.mjs` skipped `app/lib/`, so copy inside `app/lib/affiliate-resources.ts` was never scanned by CI.

## What Changes
- Replace the bloated multi-sentence disclosure in `app/components/KitBrowser.tsx` with a strictly 1-sentence, plain-English disclosure under 160 characters.
- Strip all internal QA/process leakage and AI-slop phrasing from `app/lib/affiliate-resources.ts` while leaving every product URL, affiliate tag, price range, and `unitKind` structure unchanged.
- Expand `scripts/check-public-copy.mjs` (`npm run check:copy`) to scan all public copy files under `app/` (including `app/lib/affiliate-resources.ts` and feature client components), block QA-meta leakage, code identifier leakage (`unitKind`), privacy engineering jargon outside `/privacy`, and expanded AI-slop phrases, and fail CI if any affiliate disclosure exceeds 1 sentence or 160 characters.
- Add failing-first unit tests in `tests/public-copy-gate.test.mjs` and rendered disclosure assertions in `tests/affiliate-resources.test.ts`.

## Impact
`app/components/KitBrowser.tsx`, `app/lib/affiliate-resources.ts`, `scripts/check-public-copy.mjs`, `tests/public-copy-gate.test.mjs`, and `tests/affiliate-resources.test.ts`. No URL, tag, routing, or tracking behaviour changes.
