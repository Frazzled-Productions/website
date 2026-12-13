## Context

Every page on the site is a hand-written `page.tsx` and every route is prerendered. The site runs on a
Cloudflare Worker built by OpenNext, which has no access to the repo's files at request time, so
anything read from disk must be read during `next build`.

## Decisions

### D1. Read markdown at build with `generateStaticParams` and `dynamicParams = false`
Each `[slug]` route lists the published guides in `generateStaticParams` and sets
`dynamicParams = false`, so every guide is prerendered and any other slug is a 404 without running the
page (`node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-static-params.md`,
`.../02-route-segment-config/dynamicParams.md`). The index pages, product pages and `app/sitemap.ts`
read the same folder at build. Nothing reads the disk at request time. Rejected: MDX (adds a compile
step and lets content run code); a generated JSON module (one more build step and file to keep in sync).

### D2. Drafts never ship
`status` is `draft` or `published`; only `published` reaches a route, index, product page list or the
sitemap. An index with no published guide calls `notFound()` (prerendered as a 404), so the four new
routes add nothing to the live site until something is published. A published guide may not link to a
draft (test), and may not carry a `review` field (test).

### D3. Two small parsers, no plugins
`marked` (GitHub-flavoured markdown, tables) and `yaml` (front matter with lists of sources).
Raw HTML in a guide is escaped, not passed through: guides are text, not markup. Tables are wrapped in
a scrolling container for narrow screens.

### D4. The page owns the H1
A guide's body must open with `# <title>`, matching the front matter. The page drops that line and
renders the title itself, so there is one `h1` and it always matches the metadata.

### D5. Structured data only where it is honest
Every guide gets `Article` with `headline`, `description`, `dateModified` (= `updated`), `inLanguage`
`en-GB`, and the studio as author and publisher. `HowTo` is added only when the front matter sets
`howTo: true`, and its steps are read from the guide's own `## Step N: ...` headings and the first
paragraph under each, so the data cannot say more than the page. No `datePublished` (front matter has no
publish date yet; a made-up one is worse than none).

### D6. Campaign links
Apple's format is `https://apps.apple.com/app/apple-store/id<app id>?pt=<provider token>&ct=<campaign>&mt=8`,
and a campaign token is at most 30 characters (App Store Connect Analytics Help, "Campaign links",
read 12 December 2026). Each guide's front matter carries its own short `campaign` (for example
`guide-roast-beef`), checked for length, characters and uniqueness by the test. `pt` is added once
`APP_STORE_PROVIDER_TOKEN` is set (open call 1).

## Risks

- **Fact drift.** Guides quote government and industry figures that can change. Each source carries the
  date it was checked; the pre-publish review re-opens them.
- **Unverified on the Worker until a preview runs.** Verified with `next build`, `next start` and
  `npm run cf:build`; the PR preview is the first run on the Worker itself.
