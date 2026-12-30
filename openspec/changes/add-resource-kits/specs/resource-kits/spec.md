## ADDED Requirements

### Requirement: Physical supply guides
The site SHALL display a commission disclosure before retailer links on /loop-year/supplies and /roast-conductor/kit.

#### Scenario: No partner configured
- **WHEN** a visitor opens either guide
- **THEN** the disclosure explains that no links earn commission and retailer URLs omit affiliate IDs

#### Scenario: Amazon tracking enabled
- **WHEN** an Amazon market has a tracking ID
- **THEN** its links carry that ID and an ad label, and the page identifies Amazon Associate earnings
