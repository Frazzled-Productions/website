## 1. Implementation
- [x] 1.1 Audit public website copy across all pages, components, guides, and `app/lib/affiliate-resources.ts` for AI slop and leaked internal QA/chat context.
- [x] 1.2 Rewrite the affiliate disclosure in `app/components/KitBrowser.tsx` to strictly one plain-English sentence under 160 characters and clean up all leaked QA-meta and AI-slop phrases in `app/lib/affiliate-resources.ts` without modifying product URLs, tags, prices, or `unitKind` structures.
- [x] 1.3 Extend `scripts/check-public-copy.mjs` to scan copy-bearing `app/lib/` and client component files, block internal QA-meta leakage, `unitKind` copy leaks, privacy jargon outside `/privacy`, AI-slop cliches, and multi-sentence or >160-character affiliate disclosures.
- [x] 1.4 Add unit tests in `tests/public-copy-gate.test.mjs` and `tests/affiliate-resources.test.ts` verifying the new CI guardrails catch bad copy and pass on the cleaned site.
- [x] 1.5 Pass all local quality gates (tests, copy gate, lint, typecheck, build, openspec strict validation, Knip, jscpd, gitleaks, and zero added em dashes).
