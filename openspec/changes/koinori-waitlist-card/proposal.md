## Why

The studio home page lists Poké Memory, Roast Conductor and Loop Year but not Koinori (#113). The site
is a free backlink and trust signal. Fraser asked on 14 December 2026 for a waitlist card linking to
the koinori.com waitlist, with no launch date or price, no vendor named and no unchecked Japanese.

Refs #113.

## What Changes

- A fourth project card, Koinori, badged "Waitlist", opening the waitlist on koinori.com in a new tab
  with `?ref=studio-home` (the same `ref` the Koinori guides use).
- Copy: "A Japanese course for iPhone that hears your pitch accent: say a word and it draws your pitch
  over a reference. Not out yet: join the waitlist." (from `/koinori`; no Japanese characters).
- A plain link, not `TrackedLink`: the website privacy notice says it counts clicks on two links only,
  so counting a third needs a notice change first.
- `studio-home-page`: new requirement; the pending "Project cards" delta now says Koinori follows.

## Impact

`app/page.tsx`, `tests/home-page.test.ts`. No privacy, analytics or event change.

## Also touches

- About sentence: no change (it lists what is shipping; Koinori is not).
- `/koinori` and its guides, the privacy notice: no change.

## Out of scope

Counting Koinori card clicks (needs the privacy notice's "two links" changed, Fraser's wording).

## Owner decisions relied on

- 14 December 2026, Fraser: add Koinori as a waitlist card to the koinori.com waitlist; no launch date
  or price; no vendor (OpenRouter only if one is named at all); no Japanese unless checked by UniDic.

## Removes

Nothing, because this only adds a card.

## Clarifications

- 2026-12-14: Fraser's instruction above; no Japanese is used, so no UniDic check is needed.
