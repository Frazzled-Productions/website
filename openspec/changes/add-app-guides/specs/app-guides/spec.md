## ADDED Requirements

### Requirement: Guides are markdown files read at build
Each guide SHALL be one markdown file at `content/<app>/guides/<slug>.md`, where `<app>` is
`roast-conductor` or `loop-year`, and the files SHALL be read only during the build.

#### Scenario: Request time
- **WHEN** a visitor opens a guide on the Worker
- **THEN** the response is the page prerendered at build, and nothing reads `content/`

### Requirement: Guide front matter
Each guide's YAML front matter SHALL hold `title`, `description`, `slug` (the file name), `route`
(`/<app>/guides/<slug>`), `app` (the folder), `primaryKeyword`, `secondaryKeywords`, `campaign`,
`status` (`draft` or `published`), `updated` (`YYYY-MM-DD`) and `sources` (each with `title`, an
`https` `url` and a `checked` date; an empty list needs a `source-note`). The body SHALL open with
`# <title>`.

#### Scenario: A guide is missing a field
- **WHEN** a guide's front matter has no `campaign`
- **THEN** `npm test` fails naming the file and the field

### Requirement: Only published guides reach the site
A guide whose `status` is not `published` SHALL have no page, no entry on its index or product page and
no sitemap entry. An index with no published guide SHALL answer 404. A published guide SHALL NOT link
to a draft guide or carry a `review` field.

#### Scenario: Draft guide
- **WHEN** `content/roast-conductor/guides/roast-beef-cooking-times.md` has `status: draft`
- **THEN** `/roast-conductor/guides/roast-beef-cooking-times` answers 404 and appears nowhere on the site

#### Scenario: Publishing
- **WHEN** Fraser sets `status: published` and the site is rebuilt
- **THEN** the guide has a page, is listed on its index and product page, and is in `/sitemap.xml`

### Requirement: Guide page
A published guide's page SHALL render inside its app's frame with the title as the only `h1`, the
updated date, the body (headings, lists, tables, quotes and links) with raw HTML escaped, the sources
with the date each was checked, and a link to the guide index.

#### Scenario: Tables render
- **WHEN** the turkey guide is published and rendered
- **THEN** its cooking-time table is an HTML `table` inside a horizontally scrolling wrapper

### Requirement: Guide page call to action
A guide page SHALL end its body with a box linking to the app's page and, when the app has an App Store
id, to the App Store with the guide's campaign token. An app with no App Store id but a waitlist
(Koinori) SHALL link to its waitlist instead, with the guide's campaign token as `ref`.

#### Scenario: Loop Year before release
- **WHEN** a Loop Year guide renders while Loop Year has no App Store id
- **THEN** the box links to `/loop-year` and offers no App Store link

#### Scenario: Koinori before release
- **WHEN** a Koinori guide renders
- **THEN** the box links to `/koinori` and to `https://koinori.com/?ref=<campaign>`, and offers no App
  Store link

### Requirement: Guide page metadata
A guide page's metadata SHALL use the front matter title and description, a canonical URL of the
guide's route, and Open Graph type `article` with the modified time from `updated`.

#### Scenario: Browser tab
- **WHEN** a published guide is open
- **THEN** the document title is the guide's title followed by " | Frazzled Productions"

### Requirement: Structured data
Every guide page SHALL embed `Article` JSON-LD with the headline, description, `dateModified` equal to
`updated`, `inLanguage` `en-GB` and Frazzled Productions as author and publisher, with `<` escaped,
and a `BreadcrumbList` of the studio, the app's page, the app's guide index and the guide. A
guide with `howTo: true` SHALL also embed `HowTo`, whose steps come only from its `## Step N:` headings
and the first paragraph under each.

#### Scenario: Yarn guide
- **WHEN** the yarn guide (`howTo: true`) renders
- **THEN** its `HowTo` has one step per "Step N" heading, in order

### Requirement: Campaign links
A guide's App Store link SHALL be `https://apps.apple.com/app/apple-store/id<app id>?ct=<campaign>&mt=8`,
with `pt=<provider token>` first once the token is set. Each `campaign` SHALL be unique, at most 30
characters, and use only the characters Apple allows.

#### Scenario: Provider token not set
- **WHEN** `APP_STORE_PROVIDER_TOKEN` is empty
- **THEN** the link carries `ct` and `mt` but no `pt`

### Requirement: Guides are listed and mapped
Each app's index (`/<app>/guides`) SHALL list its published guides, newest `updated` first, with title,
description and date. The app's product page SHALL list the same guides under a "Guides" heading with
a link to the index, and SHALL show nothing extra when there are none. `/sitemap.xml` SHALL list every
published guide and every index with at least one, each with `lastModified` from `updated`.

#### Scenario: Nothing published yet
- **WHEN** every guide is a draft
- **THEN** `/roast-conductor` and `/loop-year` look as they did before this change, and the sitemap has
  no guide URL
