# Frazzled Productions

The company website for [Frazzled Productions](https://frazzledproductions.com), an independent software studio based in London.

It is a studio site introducing the studio and its projects, a fan projects page for [Poké Memory](https://pokememory.com) (kept apart from the Ko-fi Support section), plus pages for the Roast Conductor iPhone app
(product, support, privacy policy, terms of use and a sample recipe) under `/roast-conductor`, the Loop Year
iPhone app (product, support and privacy policy) under `/loop-year`, a short Koinori page with its
guides under `/koinori`, and the website's own privacy notice at `/privacy`.

## Tech stack

- [Node.js 24](https://nodejs.org) (pinned in `.nvmrc`)
- [Next.js 16](https://nextjs.org) (App Router)
- [React 19](https://react.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- [TypeScript](https://www.typescriptlang.org)
- Deployed to [Cloudflare Workers](https://developers.cloudflare.com/workers/) with [OpenNext](https://opennext.js.org/cloudflare)

## Getting started

This repo runs on Node.js 24. The major lives in [`.nvmrc`](.nvmrc), so `nvm use` (or `fnm use`)
picks it up, and `engines` in `package.json` restates it for npm (and for Vercel until the cutover).
Nothing else should restate it: `npm run check:node-version` fails if anything does and disagrees.

Install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site. The page auto-updates as you edit files under `app/`.

## Configuration

Environment variables (see `.env.example`):

| Variable | Description |
| --- | --- |
| `KOFI_URL` | Full URL of the studio's Ko-fi page (e.g. `https://ko-fi.com/frazzledproductions`). The home page's **Support** section only renders when this is set at build, so the donation mechanism stays off the live site until it is set as the `KOFI_URL` repository variable, which `deploy.yml` passes to the production build. |
| `NEXT_PUBLIC_CF_BEACON_TOKEN` | Cloudflare Web Analytics site token (a public site tag, not a secret). When set at build, every page loads the Cloudflare Web Analytics beacon; unset (local and preview builds) means no beacon. Set as a repository variable for production only. |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog EU project API key (a public write-only key, not a secret) for cookieless, zero-PII `affiliate_link_clicked` events on `/roast-conductor/kit` and `/loop-year/supplies`. Unset locally and in previews, so clicks gracefully no-op. |
| `NEXT_PUBLIC_POSTHOG_HOST` | Optional HTTPS host override for PostHog EU click capture; defaults to `https://eu.i.posthog.com`. |
| `NEXT_PUBLIC_SENTRY_DSN` | Address of the Sentry project `website` for anonymous error reports. Only a Sentry EU address (`*.ingest.de.sentry.io`) is accepted; unset or anything else means no error reports. Set as a repository variable for production only. |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | Used at build to upload source maps to Sentry, so stack traces are readable. The first two are repository variables; the token is a secret in the `production` environment. Without the token no source maps are made. |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint, then the project structure check below |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm test` | Run the tests in `tests/` with Node's built-in test runner |
| `npm run cf:build` | Build the site as a Cloudflare Worker with OpenNext (output in `.open-next/`) |
| `npm run cf:preview` | Build, then serve the Worker locally under `wrangler dev` at http://localhost:8787 |
| `npm run cf:deploy` | Deploy the production Worker `website` (CI only) |
| `npm run check:node-version` | Check that nothing contradicts the Node major in `.nvmrc` |
| `npm run check:structure` | Check the **Project structure** block below against the contents of `app/` |
| `npm run check:copy` | Check public copy and app pages against `content/app-facts.json` (pass `-- --verify-asc` locally to check live App Store Connect statuses) |

## Project structure

```
app/
  layout.tsx          Root layout, fonts, metadata (title template, Open Graph), and the Cloudflare Web Analytics beacon
  page.tsx            Single-page content (hero, about, projects, support, contact)
  global-error.tsx    Error page for a page that fails to render; reports the error to Sentry
  globals.css         Global styles and product themes
  icon.svg            Monogram favicon (Next.js app icon convention)
  sitemap.ts          /sitemap.xml, every page route and each published guide (tests/sitemap.test.ts keeps it complete)
  api/
    event/
      route.ts        POST /api/event, the click-count endpoint (logic in lib/events.ts)
  monitoring/
    route.ts          POST /monitoring, passes browser error reports to Sentry EU (logic in lib/sentry-tunnel.ts)
  fan-projects/
    page.tsx          Fan projects page (Poké Memory card; no Ko-fi, website #119)
  components/
    AffiliateLink.tsx Outbound retailer anchor firing cookieless, zero-PII click events
    AppAnalyticsPrivacySection.tsx Shared PostHog EU product analytics and RevenueCat events section for app privacy policies
    CompanyDisclosure.tsx  Statutory company disclosure, the single source for every footer
    AppGuidesList.tsx Published guides list on each product page
    GuideArticle.tsx  One guide page: title, body, app box with the App Store campaign link (or waitlist link), sources
    KitBrowser.tsx    Cookieless UK/US switcher, starter bundles and task-first product browser for resource kit hubs
    ResourceKit.tsx   Shared kit hub wrapper, hero callout and product layout helpers
    GuideIndex.tsx    The list of one app's published guides, for its guides index page
    SupportButton.tsx Ko-fi donation button and its on-page modal
    TrackedLink.tsx   External link that sends a click event to /api/event
  lib/
    affiliate-resources.ts   Community-researched tiered kit copy, destinations and optional tracking
    affiliate-tracking.ts    Zero-PII PostHog EU affiliate click fetch tracker and traffic-source classifier
    blanket-planner.ts Pure logic for the temperature blanket palette planner (bands, presets, 30-day strip)
    events.ts         Click counts: the two event names, the endpoint handler and sendEvent
    guides.ts         Guides: reads, checks and renders content/<app>/guides/*.md at build
    json-ld.ts        Structured data: writes JSON-LD that cannot close its script element
    roast-calculator.ts Pure logic for the Sunday roast timing calculator (backwards timeline and oven clash checks)
    sample-recipe.ts  Single source of truth for the Roast Conductor sample recipe and its schema.org JSON-LD
    sentry-privacy.ts Error reports: the EU address check, the scrubber and the SDK options
    sentry-tunnel.ts  Error reports: the /monitoring handler, which drops IP addresses and headers
  koinori/
    layout.tsx        Shared header, navigation and footer for the Koinori pages
    page.tsx          Koinori product showcase (Kiln Seal icon, live 1.0.0 screenshots, waitlist on koinori.com)
    guides/
      page.tsx        Koinori guides index (a 404 until a guide is published)
      [slug]/
        page.tsx      One published Koinori guide (drafts are 404s)
    privacy/
      page.tsx        Koinori privacy policy (mirrors koinori.com/privacy for App Store Connect and studio visitors)
    support/
      page.tsx        Koinori support page and FAQ
    terms/
      page.tsx        Koinori terms of use (points to Apple's standard licence; billing and optional AI tutor)
  loop-year/
    layout.tsx        Shared header, navigation and footer for the Loop Year pages
    page.tsx          Loop Year product page
    guides/
      page.tsx        Loop Year guides index (a 404 until a guide is published)
      [slug]/
        page.tsx      One published Loop Year guide (drafts are 404s)
    supplies/
      page.tsx        loop-year equipment guide
    planner/
      BlanketPlanner.tsx Interactive client component for the temperature blanket palette planner
      page.tsx        Temperature blanket palette planner page (/loop-year/planner)
    privacy/
      page.tsx        Loop Year privacy policy (linked from App Store Connect and the app)
    support/
      page.tsx        Loop Year support page and FAQ (the App Store support URL)
    terms/
      page.tsx        Loop Year terms of use (points to Apple's standard licence; the unlock; weather credits)
  privacy/
    page.tsx          Website privacy notice (analytics, tracked link events, error reports, Ko-fi), linked from the footer
  roast-conductor/
    layout.tsx        Shared header, navigation and footer for the Roast Conductor pages
    page.tsx          Roast Conductor product page
    kit/
      page.tsx        roast-conductor equipment guide
    calculator/
      RoastCalculator.tsx Interactive client component for the Sunday roast timing calculator
      page.tsx        Sunday roast timing calculator page (/roast-conductor/calculator)
    guides/
      page.tsx        Roast Conductor guides index (a 404 until a guide is published)
      [slug]/
        page.tsx      One published Roast Conductor guide (drafts are 404s)
    privacy/
      page.tsx        Roast Conductor privacy policy (linked from App Store Connect and the app)
    sample-recipe/
      page.tsx        Sample recipe with schema.org JSON-LD, for trying the app's recipe link import
    support/
      page.tsx        Roast Conductor support page and FAQ (the App Store support URL)
    terms/
      page.tsx        Roast Conductor terms of use (Apple's standard licence; cooking times are estimates)
```

`npm run check:structure` fails if this block and the contents of `app/` disagree, so it cannot
quietly go stale again.

## Guides

Guides are markdown files in `content/roast-conductor/guides/`, `content/loop-year/guides/` and
`content/koinori/guides/`, read
and rendered at build by `app/lib/guides.ts` (the Worker cannot read files at request time), and served
at `/<app>/guides/<slug>`. OpenSpec change `add-app-guides` has the rules; in short:

- **Front matter**: `title`, `description` (up to 170 characters), `slug` (the file name), `route`,
  `app`, `primaryKeyword`, `secondaryKeywords`, `campaign` (the App Store `ct` token, up to 30
  characters, unique), `status`, `updated` and `sources` (title, url, date checked). `howTo: true` adds
  `HowTo` structured data built from `## Step N:` headings. The body opens with `# ` and the title.
- **Publishing**: only `status: published` reaches the site (page, index, product page list,
  sitemap). Drafts get no route. A published guide may not link to a draft or carry a `review` note.
- **Checks**: `npm test` (`tests/guides.test.ts`) checks every file's front matter, renders it, checks
  its internal links and looks for em dashes.
- **App Store link**: `https://apps.apple.com/app/apple-store/id<app id>?ct=<campaign>&mt=8`, with
  `pt=` once `APP_STORE_PROVIDER_TOKEN` in `app/lib/guides.ts` is set from App Store Connect.
- **Waitlist link**: an app with no App Store id but a `waitlistUrl` in `APPS` (Koinori) gets
  `<waitlistUrl>?ref=<campaign>` in the app box instead.
- **Structured data**: every guide gets `Article` and `BreadcrumbList` JSON-LD; `HowTo` as above.
- **Japanese examples** (Koinori guides): pitch accents come from UniDic only, never from memory,
  and every guide carries a `review` note until a native speaker has checked each example.

## CI

Pull requests and pushes to `main` run lint, type-check, build and tests via GitHub Actions (see `.github/workflows/ci.yml`).

`.github/workflows/code-health.yml` fails a pull request that adds dead code (Knip: an unused file,
export, type or dependency) or a new duplicated block (jscpd). Debt already on `main` is ratcheted:
`.knip-suppressions.json` lists the unused exports and types it allows, and the jscpd allowance is the
clones on the PR's base, capped at `baseline-count`. After removing debt, run
`npx knip --prune-suppressions` and lower `baseline-count`, so it cannot come back.

## Deployment

The site is served at [frazzledproductions.com](https://frazzledproductions.com) and www by the
Cloudflare Worker `website` (OpenSpec change `run-site-on-cloudflare-workers`, ops #610; cutover 19
November 2026). The two hostnames are Worker Custom Domains attached in Cloudflare, not routes in
`wrangler.jsonc`, so a deploy never changes DNS.

`.github/workflows/deploy.yml` deploys with wrangler:

- **Push to `main`:** tests, `npm run cf:build`, D1 migrations applied to `website-events` and to
  `website-events-preview`, `npm run cf:deploy` to the Worker `website`, then the shared post-deploy
  smoke check (`Frazzled-Productions/.github` `web-deploy-smoke.yml`) verifying HTTP 200 and the 6
  security headers across all live routes on `https://frazzledproductions.com`.
- **Pull request:** tests and the same build without the analytics token, with no Cloudflare token;
  the built `.open-next/` is kept for a day as the artefact `preview-bundle`. When that run passes
  for a branch of this repo into `main`, `.github/workflows/preview-upload.yml` uploads it as a preview
  version of the separate `website-preview` Worker with the alias `pr-<number>`, and a comment on
  the PR gives its URL. Previews never touch production data, because version URLs share their
  Worker's bindings. A migration the PR adds reaches the preview database only after it merges.
- **No token in the job's environment** (the preview token not created yet, or before the account is
  set up): the Cloudflare steps are skipped with a notice and the job passes.

**Deploy guard** (ops #610, 19 November 2026; koinori #2925 F3 and F4, 20 November 2026). No
Cloudflare token is a repository secret, and no pull request job reads one. `production` admits only
`main` and holds `CLOUDFLARE_API_TOKEN`, the account token (D1, R2 and Workers write). `Preview` also
admits only `main`, so only `preview-upload.yml` can use it; that workflow runs from `main` (GitHub
runs `workflow_run` workflows from the default branch), takes `wrangler.jsonc`, `package.json`, the
lockfile and `open-next.config.ts` from `main` rather than the PR, so a PR cannot point the preview at
the production database, and runs nothing from the artefact. The preview token is stored only as the
environment secret `CLOUDFLARE_PREVIEW_API_TOKEN` in `Preview`, never as `CLOUDFLARE_API_TOKEN`, and
is limited to the `website-preview` Worker (no D1 or R2: Cloudflare cannot limit a token to one D1
database). The repository variables are `CLOUDFLARE_ACCOUNT_ID`, `KOFI_URL` and
`NEXT_PUBLIC_CF_BEACON_TOKEN`. `wrangler.jsonc` holds the two D1 database ids, both created with
`--jurisdiction=eu`.

### Click counts

Clicks on the Poké Memory card and the "Support the studio" button are counted by `POST /api/event`
as daily totals per link in the `event_counts` table: the date, the link's name and a number, nothing
else. To read them (needs Cloudflare access):

```bash
npx wrangler d1 execute website-events --remote --command "SELECT day, name, count FROM event_counts ORDER BY day DESC LIMIT 60"
```

Page views are in the Cloudflare dashboard under Web Analytics.

### Error reports

With `NEXT_PUBLIC_SENTRY_DSN` set, faults in the browser or the Worker go to the Sentry project
`website` (org `frazzled-productions`, EU region, free plan with 5,000 errors a month). Errors only: no
tracing, session replay, visit counts or breadcrumbs. `app/lib/sentry-privacy.ts` lists every field a
report may hold; to send a new one, add it there and update `/privacy` in the same PR. SDK version 11 has
no `sendDefaultPii` option: `dataCollection`, with everything off, replaces it. The SDK's own tunnel passes on
visitors' IP addresses, so `/monitoring` is our own route.

### Rollback

For 14 days after the cutover, Vercel is the rollback. Vercel still builds every push to `main`, so
first use Vercel's Instant Rollback to the pre-merge production deployment
(`dpl_42iin6ig53fsi99GxQVTZcq6GxQf`, commit `3fff1e5`), then remove the two Worker Custom Domains and
recreate the apex A record (`76.76.21.21`) and the `www` CNAME (`cname.vercel-dns.com`), DNS only.

---

FRAZZLED PRODUCTIONS LTD &nbsp;|&nbsp; Company No. 17258540 &nbsp;|&nbsp; 71-75 Shelton Street, Covent Garden, London, WC2H 9JQ
