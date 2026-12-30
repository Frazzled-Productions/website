## Why
`/roast-conductor/kit` and `/loop-year/supplies` previously relied on Amazon search URLs (`/s?k=...`) and generic yarn category URLs (`/collections/yarns`), mixed UK and US pricing on the same card, included awkward hybrid categories (such as gravy boats alongside fat separators), and stamped repetitive "Ad" prefixes onto every product button. Replacing them with a strictly cookieless UK/US country switcher, 100% verified direct product links, starter bundles, and task-first categories with "Pick this if..." guides turns both hubs into genuinely useful shopping guides.

## What Changes
- Replace every Amazon `/s?k=` search URL and generic category link with verified direct product URLs (`/dp/<ASIN>?tag=frazzledltd-21` for UK, `/dp/<ASIN>?tag=frazzledltd-20` for US, or exact specialist retailer product pages).
- Add a strictly cookieless (`useState` + optional `#uk`/`#us` URL hash, zero cookies, zero `localStorage`) >=44px UK (£) / US ($) country switcher curating genuinely market-appropriate brands, sizes and units for each country.
- Expand `/roast-conductor/kit` to 7 task-first categories plus two Quick-Start roast kit bundles, and `/loop-year/supplies` to 6 task-first categories (treating Crochet and Knitting as equal first-class peers, with colour packs, Palette Planner links, circular needles and blocking mats) plus Crochet and Knitting starter bundles.
- Open every category with a scannable "Pick this if..." quick guide, keep the clear upfront affiliate disclosure banner and HTML `rel="noopener noreferrer nofollow sponsored"` on paid links, and remove visible per-item "Ad" / "Affiliate" badges from individual product cards and buttons.
- Include optional `region: "uk" | "us"` in the cookieless PostHog EU `affiliate_link_clicked` payload and document it in `/privacy`.

## Impact
Resource kit data and components (`app/lib/affiliate-resources.ts`, `app/lib/affiliate-tracking.ts`, `app/components/KitBrowser.tsx`, `app/components/ResourceKit.tsx`, `app/globals.css`), website privacy notice, README structure block, and unit tests. No app binary changes.
