## ADDED Requirements

### Requirement: Guide parser boundaries
The build SHALL validate raw HTTPS citations with multi-label hosts, accept closing fences
only before LF, CRLF or EOF and limit descriptions to 170 graphemes. HowTo text SHALL
preserve code contents while removing surrounding Markdown formatting.

#### Scenario: Author submits a guide
- **WHEN** a citation contains whitespace, controls, backslashes or a malformed host, or a description exceeds 170 graphemes
- **THEN** validation fails

#### Scenario: Closing fence
- **WHEN** non-newline text immediately follows the three closing hyphens
- **THEN** that line does not end the front matter

#### Scenario: Inline formatting
- **WHEN** a step mixes links and emphasis with wrapped or double-backtick code
- **THEN** the plain text retains the code punctuation and readable link labels

#### Scenario: Machine-verifiable oracle
- **WHEN** `npm test` runs
- **THEN** `tests/guides.test.ts` passes all cases ending in `(#142)`, including equal-date title ordering
- **AND** `tests/invariants.test.ts` passes these exact cases
  - `guide citation URLs preserve valid HTTPS and reject malformed input (500 inputs)`
  - `closing fences require a line break or EOF (500 inputs)`
  - `guide descriptions accept up to 170 graphemes (500 inputs)`
  - `markdownLinks and howToSteps extract links and numbered steps without throwing (500 inputs)`
