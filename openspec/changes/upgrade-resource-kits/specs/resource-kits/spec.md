## ADDED Requirements

### Requirement: Prominent resource kit navigation and hero visibility
The site SHALL link `/roast-conductor/kit` and `/loop-year/supplies` prominently in their app top navigation bars and near the hero/CTA section of `/roast-conductor` and `/loop-year`, rather than burying them at the bottom of the product pages.

#### Scenario: Visitor lands on Roast Conductor or Loop Year product page
- **WHEN** a visitor opens `/roast-conductor` or `/loop-year`
- **THEN** the app top navigation bar and the hero/CTA area above the feature grid both link directly to `/roast-conductor/kit` or `/loop-year/supplies`

#### Scenario: Organic visitor reads a Roast Conductor or Loop Year guide
- **WHEN** a visitor opens a guide article or guide index under `/roast-conductor/guides` or `/loop-year/guides`
- **THEN** the page renders the shared compact kit callout linking directly to `/roast-conductor/kit` or `/loop-year/supplies` (while `/koinori/guides` omits it)

### Requirement: Price-tiered community recommendations with balanced verdicts
Each category on `/roast-conductor/kit` and `/loop-year/supplies` SHALL organise specific real products into clear price tiers (`Budget`, `Mid-Range`, `Splurge`), displaying approximate GBP/USD price ranges alongside both "Why get it" and "Why skip it" guidance after a prominent affiliate disclosure.

#### Scenario: Visitor reads a kit hub
- **WHEN** a visitor opens `/roast-conductor/kit` or `/loop-year/supplies`
- **THEN** the UK ASA/CAP, FTC and Amazon Associate disclosure appears before any link, paid Amazon links carry `frazzledltd-21` (UK) or `frazzledltd-20` (US) with `Ad ·` and `rel="noopener noreferrer nofollow sponsored"`, unpaid partner links omit `Ad ·` and `sponsored`, and every item displays its tier, price range, "Why get it" and "Why skip it"

### Requirement: Cookieless zero-PII PostHog EU affiliate click tracking
Clicking any outbound retailer link on `/roast-conductor/kit` or `/loop-year/supplies` SHALL fire a non-blocking, cookieless `affiliate_link_clicked` event to `${host}/capture/` (defaulting to `https://eu.i.posthog.com`) when `NEXT_PUBLIC_POSTHOG_KEY` is configured, and gracefully no-op when unset.

#### Scenario: PostHog key is configured
- **WHEN** a visitor clicks a retailer link with `NEXT_PUBLIC_POSTHOG_KEY` set
- **THEN** the client sends a non-blocking `fetch` POST (`keepalive: true`, `credentials: "omit"`, `Content-Type: application/json`) to `${host}/capture/` with `distinct_id: "anonymous"`, `$process_person_profile: false`, `$ip: null`, item metadata (`app`, `hub`, `item_id`, `item_name`, `category`, `price_tier`, `retailer`, `paid`), derived `traffic_source` (`in_app`, `search`, `social`, `internal`, `direct` or `referral`) and `app_source` restricted strictly to allowlisted app identifiers (`loop_year_app`, `roast_conductor_app`, `koinori_app`), without cookies, credentials, storage, raw referrer URLs or arbitrary query values

#### Scenario: PostHog key is unset
- **WHEN** `NEXT_PUBLIC_POSTHOG_KEY` is empty or unset
- **THEN** clicking a retailer link sends no network request and never blocks or throws
