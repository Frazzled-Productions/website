## Why

Nothing on the home page reads `prefers-reduced-motion` (#68). A visitor who asks for reduced motion
still gets the looping heading flicker, gradient shift, card pulse, typing tagline and moving grid,
which loop for as long as the page is open (WCAG 2.2.2 and 2.3.3). The baseline spec records this as
"Motion runs regardless of preference".

Refs #68.

## What Changes

- `globals.css`: a `prefers-reduced-motion: reduce` block turns off the flicker, gradient shift, card
  pulse and Tailwind's pulse (the typing cursor).
- New `app/lib/reduced-motion.ts`: `useReducedMotion()` (`useSyncExternalStore`, false on the server, so
  no hydration mismatch) and the media query string.
- `Typewriter`: with reduced motion, the tagline shows whole at once with no cursor and no timers.
- `HorizonGrid`: with reduced motion, one still frame, redrawn on resize, and no light cycle.
- The baseline requirement is renamed and now requires all this.

## Impact

Four files and a new module, a new test, the README tree. Visitors without the preference see no
change.

## Also touches

- Cursor glow: no change, because it follows the pointer rather than playing on its own.
- Other pages: only the CSS classes, which they do not use.

## Out of scope

The cursor glow on touch devices (open call in the spec's Clarifications).

## Removes

The baseline requirement "Motion runs regardless of preference".

## Clarifications

- 2026-12-14: none asked; holding still (rather than slowing) is what the media query asks for.
