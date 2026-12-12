## 1. Tests first

- [x] 1.1 `tests/guides.test.ts`: front matter rules, drafts produce no route, raw HTML escaped, H1 must
  match the title, campaign token rules, campaign link format, `Article` and `HowTo` JSON-LD, and for
  every guide in `content/`: required front matter, renders, internal links resolve, no em dash.
  Verify: `npm test` fails before `app/lib/guides.ts` exists.

## 2. Build

- [x] 2.1 `marked` and `yaml` (exact), `app/lib/guides.ts`, the two `[slug]` routes and
  `GuideArticle`. Verify: `npm run build` lists the routes as prerendered.
- [x] 2.2 Index routes, `GuideIndex`, `AppGuidesList` on both product pages. Verify: with no published
  guide the index answers 404 and the product pages are unchanged.
- [x] 2.3 Sitemap entries for published guides and their indexes; `tests/sitemap.test.ts` updated.
- [x] 2.4 Campaign link on the guide page's App Store button. Verify: test of the URL format.
- [x] 2.5 The nine guides, each fact rechecked against live sources and corrected. Verify: the guide test
  passes for all nine; with one guide switched to `published` locally (not committed), `next start`
  serves it with its title, a table, the sources and the JSON-LD, and `/sitemap.xml` lists it.
- [x] 2.6 README structure block and "Guides" section. Verify: `npm run lint` (runs `check:structure`).

## 3. Before merge

- [x] ~~3.1 Set `APP_STORE_PROVIDER_TOKEN` (open call 1).~~ needs-fraser; to be filed as an issue
- [x] ~~3.2 Publish guides (open call 2).~~ needs-fraser; to be filed as an issue
