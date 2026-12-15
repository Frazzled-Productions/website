## ADDED Requirements

### Requirement: Fan projects page

`/fan-projects` SHALL show the Poké Memory card ("Live", opens `https://pokememory.com` in a new tab with `noopener noreferrer` and fires `pokememory_click`), say that fan projects are free and unofficial, link back to the home page and carry the company footer. It SHALL NOT show the Support section or any link to Ko-fi (#119, Fraser 14 Dec 2026; ops ADR 0002).

#### Scenario: Poké Memory card clicked

- **WHEN** a visitor clicks the Poké Memory card on `/fan-projects`
- **THEN** `pokememory_click` is tracked and `https://pokememory.com` opens in a new tab

#### Scenario: Ko-fi configured

- **WHEN** the site is built with `KOFI_URL` set
- **THEN** the home page shows Support and `/fan-projects` still shows no Support section or Ko-fi link

Source: `app/fan-projects/page.tsx`. Tests: `tests/home-page.test.ts`.
