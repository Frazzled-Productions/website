## MODIFIED Requirements

### Requirement: Light cycle

On devices where `(hover: none)` does not match, the grid SHALL spawn a cyan light cycle 3000ms after the component mounts, and schedule the next spawn 8000 to 14000ms after each one ends. Each spawn SHALL allow for the grid's drift since load, so every cycle starts on the canvas (#67).

Source: `app/lib/horizon-cycle.ts`, `app/components/HorizonGrid.tsx`. Tests: `tests/horizon-cycle.test.ts`.

#### Scenario: Touch device

- **WHEN** `(hover: none)` matches
- **THEN** no cycle is ever scheduled, and only the grid shows

#### Scenario: First cycle

- **WHEN** the page has been open 3 seconds on a pointer device
- **THEN** a cycle enters 20px beyond a random side, on the grid line nearest a random height between 30% and 70% of the canvas, moves 2.5 canvas pixels per animation frame to a random column between 25% and 75% of the width, then turns up by 800px, drawing a glowing trail of at most 500 points and a white head while its path scrolls with the grid

#### Scenario: Cycle ends

- **WHEN** a cycle passes its last waypoint, or its drawn height leaves the canvas by more than 20px
- **THEN** it is removed

#### Scenario: Later spawns

- **WHEN** the page stays open on a pointer device and a cycle is spawned at any time (tested at 3 s to 10 minutes, on 1440x360, 1920x432, 2560x576 and 390x300 canvases)
- **THEN** it starts on the canvas, on a grid line, between about 30% and 70% of the canvas height, so a cycle recurs every 8 to 14 seconds after the last one ends

#### Scenario: Short canvas

- **WHEN** the canvas is 300px tall
- **THEN** cycles still start on the canvas (the lowest spawn is under 0.7 of the height plus one and a half grid cells); before #67 the first cycle could fall past the bottom on canvases under about 340px

#### Scenario: Very tall canvas

- **WHEN** the canvas is about 864px tall
- **THEN** every cycle is drawn, as on any other size (before #67, a second cycle showed in only 3 of 200 simulated runs)
