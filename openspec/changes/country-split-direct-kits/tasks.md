## 1. Implementation
- [x] 1.1 Verify every UK and US Amazon ASIN and specialist retailer direct product URL live so zero `/s?k=` search links and zero generic category URLs exist.
- [x] 1.2 Add a strictly cookieless UK (£) / US ($) segmented switcher with genuinely localised products, units, starter bundles, and task-first categories (equal first-class Crochet & Knitting on `/loop-year/supplies`, 7 workflow categories on `/roast-conductor/kit`).
- [x] 1.3 Keep the upfront affiliate disclosure banner and `rel="noopener noreferrer nofollow sponsored"` on paid links while removing per-item "Ad" / "Affiliate" badges from cards and buttons.
- [x] 1.4 Include `region` in cookieless PostHog EU click tracking, update `/privacy` and `README.md`, and add unit tests enforcing direct product URLs and country-split behaviour.
- [x] 1.5 Verify responsive visual craft at 390px and 390px/32px zoom in Light and Dark mode plus all CI gates (lint, copy, typecheck, build, test, Knip, jscpd, openspec, gitleaks, em-dash).
