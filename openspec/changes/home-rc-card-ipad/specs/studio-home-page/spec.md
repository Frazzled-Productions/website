## MODIFIED Requirements

### Requirement: About section

The home page SHALL show an About section describing Frazzled Productions as an independent software studio based in London, currently shipping Roast Conductor on iPhone and iPad and Poké Memory on the web.

Source: `app/page.tsx:45-55` (since #120)

#### Scenario: About copy

- **WHEN** a visitor reads the About section
- **THEN** it says "Currently shipping Roast Conductor on iPhone and iPad, and Poké Memory on the web."

### Requirement: Project cards

The Projects section SHALL list these cards, then Koinori ("Koinori waitlist card"), each with a name, a badge and a short description: Poké Memory ("Live", opens `https://pokememory.com` in a new tab with `noopener noreferrer` and fires `pokememory_click`), Roast Conductor ("Live", links to `/roast-conductor`, "An iPhone and iPad app", #72) and Loop Year ("Coming soon", links to `/loop-year`).

Source: `app/page.tsx` (Projects), `app/components/TrackedLink.tsx:19-30`

#### Scenario: Poké Memory card clicked

- **WHEN** a visitor clicks the Poké Memory card
- **THEN** `pokememory_click` is tracked and `https://pokememory.com` opens in a new tab

#### Scenario: Roast Conductor card clicked

- **WHEN** a visitor clicks the Roast Conductor card
- **THEN** the site navigates to `/roast-conductor` in the same tab and no custom event is tracked

#### Scenario: Roast Conductor card words

- **WHEN** a visitor reads the Roast Conductor card
- **THEN** it says "An iPhone and iPad app", matching the About section and `/roast-conductor`

#### Scenario: Loop Year card

- **WHEN** a visitor reads the Projects section
- **THEN** the Loop Year card is badged "Coming soon" and links to `/loop-year`
