## MODIFIED Requirements

### Requirement: Typed tagline

The hero SHALL type "Software for the fun of it." in gradient text, a character every 55ms after 600ms, with a pulsing `|` cursor until done. The server HTML SHALL also hold the whole tagline, visually hidden and in `<noscript>`, with the typed copy hidden from assistive technology. The typing SHALL clear its timers when it ends.

Source: `app/page.tsx:26-28`, `app/components/Typewriter.tsx`, `app/globals.css:56-69`

#### Scenario: Typing completes

- **WHEN** the page has hydrated and about 2 seconds have passed (600ms plus 27 characters at 55ms)
- **THEN** the full tagline is shown and the cursor is gone

#### Scenario: No JavaScript

- **WHEN** the page is viewed without JavaScript running
- **THEN** the tagline shows in full, from `<noscript>` (#70)

#### Scenario: Tagline elsewhere in the HTML

- **WHEN** the served HTML is searched for the tagline
- **THEN** it appears in the meta description, in the inline React payload, in the visually hidden span and in `<noscript>` (#70)

#### Scenario: Screen readers and crawlers

- **WHEN** the served HTML is read by a screen reader or a crawler that runs no script
- **THEN** it finds the whole tagline once in the visible-to-them markup, and the typed letters are hidden from assistive technology (#70)

#### Scenario: Unmount during typing

- **WHEN** the component unmounts, or its text changes, once typing has started
- **THEN** the interval and the delay are both cleared, and a new text types from empty (#71)

#### Scenario: Cursor colour

- **WHEN** the cursor is showing
- **THEN** it shows the inherited gradient, and sets no colour of its own (the cyan it set never showed, because `-webkit-text-fill-color: transparent` is inherited, #71)
