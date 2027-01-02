## MODIFIED Requirements

### Requirement: Sample recipe instructions (baseline, current behaviour)

Below a "Sample recipe" label and the heading derived from the shared recipe name, the page SHALL link to `/roast-conductor` and tell the reader to copy the page's address, add a dish in the app and choose "From a link", and SHALL say the app reads the method, turns it into timed steps to check and fits them into the plan.

#### Scenario: Reading the instruction

- **WHEN** a tester opens the sample recipe
- **THEN** the page names "From a link" in bold as the control to choose

### Requirement: Structured data shares the visible lists (baseline, current behaviour)

The visible heading, yield, preparation and cooking summary, ingredients list, and numbered method steps SHALL all derive from the same typed recipe definition as the embedded schema.org `Recipe` JSON-LD (`name`, `recipeYield`, `prepTime`, `cookTime`, `totalTime`, `recipeIngredient`, `recipeInstructions`), so the visible page and JSON-LD cannot drift apart.

#### Scenario: Importer reads the method

- **WHEN** a tool parses the page's JSON-LD and compares it with the visible page
- **THEN** it finds a Recipe whose name, yield, preparation and cooking durations, ingredients, and seven HowToStep entries (positions 1 to 7) all match the single shared recipe definition
