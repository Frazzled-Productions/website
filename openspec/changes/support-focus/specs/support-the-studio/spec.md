## ADDED Requirements

### Requirement: Keyboard focus stays in the modal and returns on dismissal

While open, the modal SHALL make the underlying page inert and wrap keyboard navigation
between Close and the fallback link. Closing SHALL restore focus to "Support the studio".
The parent SHALL leave keyboard events in the cross-origin iframe to the embedded page.

#### Scenario: Reverse and forward navigation
- **WHEN** a visitor presses Shift+Tab on Close
- **THEN** focus moves to the fallback link and Tab returns it to Close

#### Scenario: Leaving the embedded page
- **WHEN** Tab leaves the iframe in the forward direction
- **THEN** focus moves to the fallback link and the next Tab reaches Close

#### Scenario: Closing the panel
- **WHEN** a visitor activates Close, clicks the backdrop or presses Escape in the parent document
- **THEN** focus returns to the support button

## REMOVED Requirements

### Requirement: Baseline - keyboard focus is neither contained nor returned

**Reason**: Keyboard users could reach the page behind the modal and lost focus on dismissal (#60).
**Migration**: Keep focus inside the modal while open and return it to the support button on dismissal.

### Requirement: Baseline - the pill stays active behind the open modal

**Reason**: Background activation conflicts with modal focus containment (#60).
**Migration**: Close the panel to activate the pill again.
