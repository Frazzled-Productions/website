## ADDED Requirements

### Requirement: Koinori waitlist card

The Projects section SHALL end with a Koinori card badged "Waitlist" that opens `https://koinori.com/?ref=studio-home` in a new tab with `noopener noreferrer`, describing Koinori as a Japanese course for iPhone that hears your pitch accent and is not out yet. It SHALL name no price, launch date or vendor, carry no Japanese text, and send no click event.

#### Scenario: Koinori card clicked

- **WHEN** a visitor clicks the Koinori card
- **THEN** the koinori.com waitlist opens in a new tab and no click is counted

#### Scenario: Koinori card words

- **WHEN** a visitor reads the Koinori card
- **THEN** it says "Not out yet: join the waitlist." and shows no price, date, vendor name, kana or kanji

Source: `app/page.tsx` (Projects). Tests: `tests/home-page.test.ts`.
