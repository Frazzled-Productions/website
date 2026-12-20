## MODIFIED Requirements

### Requirement: Effective dates and change notes

Both app policies SHALL show 20 December 2026 as their last update and effective date, retain earlier change notes and explain the analytics change.

#### Scenario: Reading Roast Conductor's history

- **WHEN** a reader reads the "Changes" paragraph
- **THEN** it lists changes on 11 October, 17 October (two), 23 October 3 November, 15 December and 20 December 2026

#### Scenario: Changes the paragraph leaves out

- **WHEN** the file's history is compared with the paragraph
- **THEN** the 18 October 2026 edit to the "Your region" text (commit `04262f9`) is not listed

#### Scenario: Checking the latest policy

- **WHEN** a reader opens either policy
- **THEN** the date and change history appear before the summary

## ADDED Requirements

### Requirement: Product analytics disclosure

Both policies SHALL explain which interactions reach PostHog EU Cloud, IP anonymisation, excluded personal content, the absence of advertising IDs and cross-app tracking, and how RevenueCat links verified purchases using a random ID.

#### Scenario: Switching analytics off

- **WHEN** a reader checks what turning off Anonymous Analytics in Settings does
- **THEN** the policy explains that in-app capture stops immediately and separate server-side purchase and unlock events remain unaffected
