## RENAMED Requirements

- FROM: `### Requirement: Motion runs regardless of preference`
- TO: `### Requirement: Reduced motion holds the page still`

## MODIFIED Requirements

### Requirement: Reduced motion holds the page still

When the visitor's system asks for reduced motion, the home page SHALL hold its looping effects still: no flicker, gradient shift or pulses, the tagline whole with no typing, a still grid and no light cycle (#68).

Source: `app/globals.css` (reduced-motion block), `app/lib/reduced-motion.ts`, `app/components/Typewriter.tsx`, `app/components/HorizonGrid.tsx`. Tests: `tests/reduced-motion.test.ts`.

#### Scenario: Reduced motion requested

- **WHEN** a visitor's system asks for reduced motion
- **THEN** the flicker, gradient shift, card pulse, typing, typing cursor pulse, grid and light cycle all hold still, and the tagline reads in full at once

#### Scenario: No preference

- **WHEN** a visitor's system does not ask for reduced motion
- **THEN** every effect runs as before

#### Scenario: Preference changed while open

- **WHEN** the visitor turns reduced motion on with the page open
- **THEN** the CSS effects and the typing stop at once; the grid stops at the next page load
