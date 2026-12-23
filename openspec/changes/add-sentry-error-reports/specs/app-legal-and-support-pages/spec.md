## MODIFIED Requirements

### Requirement: Effective dates and change notes

Both app policies SHALL show 22 December 2026 as their last update and effective date, retain earlier change notes and explain the crash report change.

#### Scenario: Reading Roast Conductor's history

- **WHEN** a reader reads the "Changes" paragraph
- **THEN** it lists changes on 11 October, 17 October (two), 23 October, 3 November, 15 December, 20 December and 22 December 2026

#### Scenario: Changes the paragraph leaves out

- **WHEN** the file's history is compared with the paragraph
- **THEN** the 18 October 2026 edit to the "Your region" text (commit `04262f9`) is not listed

#### Scenario: Checking the latest policy

- **WHEN** a reader opens either policy
- **THEN** the date and change history appear before the summary

## ADDED Requirements

### Requirement: Crash report disclosure

Both policies SHALL say that a crash sends an anonymous report to Sentry's EU region (`de.sentry.io`), what it holds, that it carries no personal details, that it is used only to fix crashes and keep the app stable, and that it is not linked to who the user is or used for tracking.

#### Scenario: Reading what is sent

- **WHEN** a reader opens "Crash reports (Sentry EU)"
- **THEN** it names the crash trace, app and iOS versions, device model and time, and rules out names, email addresses, IP addresses, identifiers and anything made in the app

#### Scenario: Switching analytics off

- **WHEN** a reader checks whether Anonymous Analytics controls crash reports
- **THEN** the policy says they are separate and that turning analytics off does not stop crash reports
