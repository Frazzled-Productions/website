## Why
Both resource kit hubs (/roast-conductor/kit and /loop-year/supplies) were buried at the bottom of product pages and listed generic descriptions instead of real, opinionated, price-tiered recommendations. The studio also needs cookieless, zero-PII click tracking to PostHog EU to measure outbound retailer interest and traffic sources without cookies or personal data.

## What Changes
- Surface both hubs prominently in each app's top navigation, studio home project cards, and high up near the hero/CTA area of /roast-conductor and /loop-year (removing the buried footer link).
- Replace generic entries with community-researched, brand-specific recommendations organised into Budget, Mid-Range and Splurge tiers, each with approximate GBP/USD price badges and concise "Why get it" and "Why skip it" verdicts.
- Keep live Amazon UK (frazzledltd-21) and US (frazzledltd-20) tags and unpaid LoveCrafts/Hobbii links with prominent UK ASA/CAP, FTC and Amazon Associate disclosures before any link.
- Wire non-blocking, cookieless, zero-PII PostHog EU `affiliate_link_clicked` tracking with coarse `traffic_source` classification (`in_app`, `search`, `social`, `internal`, `direct`, `referral`), update CSP (`connect-src`) and website privacy notice.

## Impact
Resource kit hubs, product pages and layouts, studio home page, CSP headers, privacy notice, deploy workflow and unit tests. No app binary changes.
