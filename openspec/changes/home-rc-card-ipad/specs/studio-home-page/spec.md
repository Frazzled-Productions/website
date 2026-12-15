## MODIFIED Requirements

### Requirement: About section

The home page SHALL show an About section describing Frazzled Productions as an independent software studio based in London, currently shipping Roast Conductor on iPhone and iPad. It SHALL NOT name Poké Memory (#119, Fraser 14 Dec 2026: fan projects have their own page).

Source: `app/page.tsx` (About; since #120, Poké Memory moved out by #119)

#### Scenario: About copy

- **WHEN** a visitor reads the About section
- **THEN** it says "Currently shipping Roast Conductor on iPhone and iPad." and names no Pokémon project

### Requirement: Project cards

The Projects section SHALL list these cards, then Koinori ("Koinori waitlist card"), each with a name, a badge and a short description: Roast Conductor ("Live", links to `/roast-conductor`, "An iPhone and iPad app", #72) and Loop Year ("Coming soon", links to `/loop-year`). The Poké Memory card is on `/fan-projects` ("Fan projects page", #119), and after the cards a line links there.

Source: `app/page.tsx` (Projects), `app/components/TrackedLink.tsx:19-30`

#### Scenario: Poké Memory card clicked

- **WHEN** a visitor looks for the Poké Memory card
- **THEN** it is not on the home page: a line after the cards says "We also make free fan projects" and links to `/fan-projects`, where the card fires `pokememory_click` and opens `https://pokememory.com` in a new tab (#119)

#### Scenario: Roast Conductor card clicked

- **WHEN** a visitor clicks the Roast Conductor card
- **THEN** the site navigates to `/roast-conductor` in the same tab and no custom event is tracked

#### Scenario: Roast Conductor card words

- **WHEN** a visitor reads the Roast Conductor card
- **THEN** it says "An iPhone and iPad app", matching the About section and `/roast-conductor`

#### Scenario: Loop Year card

- **WHEN** a visitor reads the Projects section
- **THEN** the Loop Year card is badged "Coming soon" and links to `/loop-year`
