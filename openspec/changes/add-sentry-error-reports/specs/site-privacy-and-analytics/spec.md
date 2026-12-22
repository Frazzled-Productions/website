## ADDED Requirements

### Requirement: Notice describes error reports
The website notice SHALL say that a broken page may send an anonymous error report through the site to Sentry in the EU, what the report holds and leaves out, that nothing is stored on the device, why it is used, and that it is deleted within 90 days. These reports are the one network call by site code besides the click counts.

#### Scenario: Reading the notice
- **WHEN** a visitor opens `/privacy`
- **THEN** "Error reports" appears after "Link clicks", and the effective date is 22 December 2026
