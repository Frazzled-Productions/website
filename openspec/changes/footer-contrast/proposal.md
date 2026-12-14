## Why

The company footer's text is 50% `#7b2fff` on `#12001f`, about 1.7:1 (#69). WCAG AA asks for 4.5:1
at this size. It carries the registered name, company number and registered office (what vendors and
Apple look for) and the home page's Privacy link, on six pages.

Refs #69.

## What Changes

- `CompanyDisclosure`'s text colour becomes `#9d7cff`: still a dim purple under the body text, at about
  6.5:1.
- A new requirement pins the contrast, with a test that computes it from the source.

## Impact

`app/components/CompanyDisclosure.tsx` (one colour), a new test. Every footer changes colour; no layout
or copy change.

## Also touches

- Home, privacy notice, Roast Conductor, Loop Year and Koinori layouts: the footer colour only.

## Out of scope

The other home page accessibility issues (#67, #68, #70, #71).

## Removes

The 50% purple footer colour.

## Clarifications

- 2026-12-14: none asked; the colour is the nearest step up the same purple that passes AA.
