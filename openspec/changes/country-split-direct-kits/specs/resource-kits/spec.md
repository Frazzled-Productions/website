## ADDED Requirements

### Requirement: Verified direct product URLs only
Every outbound product link across both UK and US views of `/roast-conductor/kit` and `/loop-year/supplies` SHALL point directly to a verified product detail page, never to an Amazon `/s?k=` search URL or a generic retailer category listing.

#### Scenario: Amazon UK or US product link is rendered
- **WHEN** a visitor views a kit guide in UK or US mode
- **THEN** every Amazon link uses the canonical `/dp/<10-character-ASIN>` product path with `tag=frazzledltd-21` on `www.amazon.co.uk` or `tag=frazzledltd-20` on `www.amazon.com`, and never contains `/s` or a `k=` search query

#### Scenario: Specialist retailer product link is rendered
- **WHEN** a kit pick links to a specialist craft or kitchen retailer
- **THEN** the URL targets that specific product's detail page rather than a store homepage or generic category index

### Requirement: Cookieless UK and US country switcher with market-appropriate curation
Both `/roast-conductor/kit` and `/loop-year/supplies` SHALL provide a >=44px UK (£) / US ($) segmented country switcher defaulting to UK using strictly cookieless React state and optional `#uk` / `#us` URL hash support, swapping to local brands, units, bundles and retailer links.

#### Scenario: Visitor switches between UK and US guides
- **WHEN** a visitor selects `UK (£)` or `US ($)`
- **THEN** the guide updates immediately without cookies or browser storage, displays metric UK or imperial US products and units, and includes `region: "uk"` or `region: "us"` in the cookieless PostHog EU `affiliate_link_clicked` payload

### Requirement: Task-first categories and starter bundles
Both kit hubs SHALL present Quick-Start starter bundles and task-first categories opening with a scannable "Pick this if..." guide, treating Crochet and Knitting as equal first-class peers on `/loop-year/supplies` and linking yarn sections to `/loop-year/planner`.

#### Scenario: Visitor browses starter bundles and categories
- **WHEN** a visitor opens `/roast-conductor/kit` or `/loop-year/supplies`
- **THEN** starter bundles appear near the top with direct product links, every category opens with a "Pick this if..." guide, and `/loop-year/supplies` gives equal prominence to Crochet and Knitting

### Requirement: Clean upfront affiliate disclosure without per-item badges
Both kit hubs SHALL display a clear upfront affiliate disclosure banner before any outbound link while omitting visible per-item "Ad" or "Affiliate" badges from individual cards and buttons and preserving `rel="noopener noreferrer nofollow sponsored"` on paid links.

#### Scenario: Visitor inspects disclosure and retailer links
- **WHEN** `/roast-conductor/kit` or `/loop-year/supplies` renders
- **THEN** the affiliate disclosure banner (including the Amazon Associate statement when Amazon tags are active) precedes the first anchor link, cards and buttons omit visible "Ad" or "Affiliate" badges, paid links carry `rel="noopener noreferrer nofollow sponsored"`, and unpaid links carry `rel="noopener noreferrer nofollow"`
