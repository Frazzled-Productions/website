## Why

Roast Conductor and Loop Year need evergreen pages that answer the searches their users make
("roast beef cooking time per kg", "christmas dinner timeline", "temperature blanket colour chart")
and lead to the app. The revenue-engine stream wrote nine draft guides as markdown with front matter
(`out/revenue-engine/content/website/`, plan in `out/revenue-engine/seo-plan.md`, 12 December 2026),
but the site has no way to show markdown: every page is a hand-written `page.tsx`, and the Worker
build (OpenNext) cannot read files at request time, so guides must be rendered at build.

Fixes: none (the seo-plan issues "Add a build-time markdown guides route", "Add guide index pages and
link them from each app page", "Include guides in the sitemap" and "Add campaign links to guide app
paragraphs" are not filed yet; this change does all four).

Depends on the web-fixes patch series (`out/web-fixes/patches/website/0001` to `0004`), applied first:
it adds `app/loop-year/page.tsx`, `app/sitemap.ts` and the title template this change builds on.

## What Changes

- **Guides as markdown in `content/<app>/guides/*.md`**, one file per guide, with YAML front matter
  (`title`, `description`, `slug`, `route`, `app`, `primaryKeyword`, `secondaryKeywords`, `campaign`,
  `status`, `updated`, `sources`). Two small, maintained parsers become dependencies: `marked`
  18.4.0 (markdown, GitHub tables) and `yaml` 2.9.1 (front matter), both exact-pinned and both past
  the repo's seven-day release-age cooldown.
- **`app/lib/guides.ts`** reads, validates and renders the guides at build. It has no Next imports,
  so the tests run it under plain Node.
- **Routes**, all prerendered: `/roast-conductor/guides`, `/roast-conductor/guides/[slug]`,
  `/loop-year/guides` and `/loop-year/guides/[slug]`. Only guides whose `status` is `published` get a
  page; drafts produce no route, no index entry and no sitemap entry. An index with no published
  guide answers 404.
- **Each guide page**: title and description metadata with a canonical URL and Open Graph `article`
  tags, `Article` JSON-LD (plus `HowTo` only where the guide is written as numbered steps), the body,
  a closing box linking to the app's page and, for an app on the App Store, a campaign link
  (`ct=<campaign>`), the sources with the date each was checked, and a link back to the index.
- **Product pages** (`/roast-conductor`, `/loop-year`) list the published guides, and show nothing
  extra while there are none. Navigation is unchanged.
- **Sitemap**: each published guide, and each index that has one, with `lastModified` from `updated`.
- **The nine guides**, every factual claim rechecked against live sources on 12 December 2026 and
  corrected where needed, all left as `draft`. Publishing is Fraser's call: flip `status`.
- **Docs**: README (structure block, a "Guides" section on adding and publishing one).

## Capabilities

### New Capabilities
- `app-guides`: markdown guides for the app sections, from file to page, index, sitemap and App Store
  campaign link.

### Modified Capabilities
None. The product pages gain a guides list that renders nothing until a guide is published, so the
`roast-conductor-pages` baseline still holds on the day this merges.

## Impact

- New: `content/`, `app/lib/guides.ts`, `app/components/GuideArticle.tsx`,
  `app/components/GuideIndex.tsx`, `app/components/AppGuidesList.tsx`, four route files,
  `tests/guides.test.ts`.
- Changed: `app/roast-conductor/page.tsx`, `app/loop-year/page.tsx`, `app/sitemap.ts`,
  `tests/sitemap.test.ts`, `app/globals.css` (table and quote styles in `.rc-prose`), `README.md`,
  `package.json`, `package-lock.json`.
- Production on merge: no visible change, because every guide is a draft.

## Open calls (Fraser)

1. **App Store provider token.** Apple only credits a campaign when the link has both `pt` and `ct`.
   The provider token comes from App Store Connect (Campaigns), so `APP_STORE_PROVIDER_TOKEN` in
   `app/lib/guides.ts` is empty and links carry `ct` alone until it is set. needs-fraser.
2. **Publishing.** Each guide stays `draft` until Fraser reads it and flips `status: published`.
   The seo-plan's calendar suggests beef, Sunday roast and thermometer guides first (end of January 2027).
3. **Loop Year's App Store id** goes into `APPS['loop-year'].appStoreId` once the app is live; until
   then its guides link only to `/loop-year`.
