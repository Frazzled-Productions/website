## ADDED Requirements

### Requirement: The company footer is readable

The company footer (`CompanyDisclosure`, on the home page, the website privacy notice and every app
page) SHALL have a text contrast of at least 4.5:1 against the page background, the WCAG AA level for
its small text. Its links inherit the same colour.

#### Scenario: The footer colour

- **WHEN** the footer is drawn on the site background `#12001f`
- **THEN** its text is `#9d7cff`, about 6.5:1 (it was 50% `#7b2fff`, about 1.7:1, #69)

Source: `app/components/CompanyDisclosure.tsx`, `app/globals.css` (`--bg`). Tests: `tests/footer-contrast.test.ts`.
