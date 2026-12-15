## Why

The home page showed the Ko-fi Support section on the same page as a "Live" Poké Memory card. ADR 0002
says donations near the Pokémon IP are a risk taken with eyes open (#119). Fraser decided on 14 December
2026 (decision box): move the Poké Memory card off the home page to a separate fan projects page with no
Ko-fi.

Fixes #119.

## What Changes

- New `/fan-projects`: the Poké Memory card (same link, same `pokememory_click` event), a line that fan
  projects are free and unofficial, a link home, the company footer. No Support section, no Ko-fi.
- Home page: the Poké Memory card goes; after the project cards a line links to `/fan-projects`; the
  About sentence drops "and Poké Memory on the web".
- The pending `home-rc-card-ipad` delta for "About section" and "Project cards" is edited to match (no
  archive bot here, so pending deltas carry the current state).
- Sitemap and README list the new page.

## Impact

`app/fan-projects/page.tsx` (new), `app/page.tsx`, `app/sitemap.ts`, `README.md`,
`tests/home-page.test.ts`. The website privacy notice is unchanged: it still counts clicks on the Poké
Memory link and the Support pill, wherever they sit.

## Also touches

- Support the studio (Ko-fi): unchanged on the home page; it is simply no longer beside a Pokémon card.
- App pages, privacy notice, analytics: no change.

## Out of scope

Removing Ko-fi, or changing Poké Memory itself.

## Removes

The Poké Memory card and its mention in the About sentence on the home page.

## Clarifications

- 2026-12-14: Fraser chose option (b) on #119: a separate fan projects page with no Ko-fi. Recorded in
  ops ADR 0002.
