## Why

On a pointer device the hero's light cycle is meant to recur every 8 to 14 seconds, but only the first
one is ever seen (#67). The grid drifts down about 27px a second and everything is drawn at
`y + drift`, while `buildCycle` picked the entry height inside the canvas without allowing for the
drift. After 10 to 15 seconds every spawn starts below the canvas and is dropped on its first frame.

Refs #67.

## What Changes

- `buildCycle` moves to `app/lib/horizon-cycle.ts` (pure, testable) and takes the drift at spawn time.
  The entry is placed that many whole grid cells higher, so it is drawn where it should be and still
  rides a grid line.
- `HorizonGrid` passes the drift and uses the same off-canvas test from the new module. Drawing, speed,
  timing and touch behaviour are unchanged.
- `studio-home-page`'s "Light cycle" now requires every cycle to start on the canvas.

## Impact

`app/components/HorizonGrid.tsx`, new `app/lib/horizon-cycle.ts`, new test. Pointer devices see a cycle
every 8 to 14 seconds instead of once.

## Also touches

- Touch devices (no cycle), the grid itself, every other section: no change.

## Out of scope

Reduced motion (#68), which will stop the grid and the cycle when asked.

## Removes

The baseline text and scenarios that described cycles being dropped unseen.

## Clarifications

- 2026-12-14: none asked; the code's own comments and the spec intend a recurring cycle.
