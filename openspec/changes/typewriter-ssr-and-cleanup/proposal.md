## Why

The hero tagline is typed in by an effect from an empty string, so the server HTML holds only the `|`
cursor: no-JavaScript visitors and crawlers that run no script never see it, and screen readers meet
a paragraph that changes letter by letter (#70). The effect's interval is cleared only from a cleanup
returned inside the `setTimeout` callback, which React ignores, so it outlives an unmount or a new
text, and nothing resets for a new text (#71). The baseline spec records both.

Refs #70, #71.

## What Changes

- `Typewriter` renders the whole tagline visually hidden (`sr-only`) and in `<noscript>`; the typed
  copy and cursor are `aria-hidden`.
- The effect's cleanup clears both the delay and the interval; a new text remounts the typing (keyed by
  the text), so it starts again from empty.
- The cursor's `color: var(--cyan)` goes: `.gradient-text` makes the text fill transparent, so it never
  showed (#71, "Also"). The cursor looks the same.
- `studio-home-page`'s "Typed tagline" follows.

## Impact

`app/components/Typewriter.tsx`, a new test. With JavaScript the hero looks and types exactly as before.

## Also touches

- Other home page sections, the light cycle, other pages: no change.

## Out of scope

Reduced motion (#68), which also covers the typing.

## Removes

The cleanup inside the `setTimeout` callback, and the cursor's unused colour.

## Clarifications

- 2026-12-14: none asked; the typed effect is unchanged for sighted visitors with JavaScript.
