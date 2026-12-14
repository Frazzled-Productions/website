## Why

The home page's Roast Conductor card says "An iPhone app", while the About text on the same page and
the product page say iPhone and iPad (#72). The baseline spec also still describes the home page before
#120 (two cards, no Loop Year).

Refs #72.

## What Changes

- The Roast Conductor card says "An iPhone and iPad app".
- `studio-home-page`: "About section" and "Project cards" describe the page as it is now (three cards,
  Loop Year "Coming soon", the #120 About sentence) plus the card wording.

## Impact

`app/page.tsx` (one sentence), a new test. No layout or style change.

## Also touches

- Product, privacy, support and guide pages: no change.

## Out of scope

The home page accessibility issues (#67 to #71).

## Removes

"An iPhone app" on the card, and the spec lines saying the page shows two cards and no Loop Year.

## Clarifications

- 2026-12-14: none asked; the app is universal (roast-conductor `docs/features.md`, iPad layout).
