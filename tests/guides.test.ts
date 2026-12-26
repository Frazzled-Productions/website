// Tests for the markdown guides (app/lib/guides.ts) and for every guide file in content/.
// Run with `npm test` (Node's built-in runner, Node 24 type stripping).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APPS,
  GUIDE_APPS,
  GuideError,
  appStoreUrl,
  formatGuideDate,
  guideJsonLd,
  howToSteps,
  loadGuides,
  markdownLinks,
  parseGuide,
  publishedGuides,
  renderMarkdown,
  waitlistUrl,
  type GuideApp,
} from '../app/lib/guides.ts';
import { SITEMAP_PATHS } from '../app/sitemap.ts';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));

function frontMatter(overrides: Record<string, string> = {}): string {
  const fields: Record<string, string> = {
    title: '"A test guide"',
    description: '"A guide used by the tests."',
    slug: 'a-test-guide',
    route: '/roast-conductor/guides/a-test-guide',
    app: 'roast-conductor',
    primaryKeyword: 'test guide',
    secondaryKeywords: '[one, two]',
    campaign: 'guide-test',
    status: 'draft',
    updated: '2026-12-12',
    sources: '\n  - title: "A source"\n    url: https://www.gov.uk/example\n    checked: 2026-12-12',
    ...overrides,
  };
  const lines = Object.entries(fields)
    .filter(([, value]) => value !== '')
    .map(([key, value]) => `${key}: ${value}`);
  return `---\n${lines.join('\n')}\n---\n`;
}

const BODY = '\n# A test guide\n\nIntro with a [link](/roast-conductor).\n\n## A table\n\n| Weight | Time |\n|---|---|\n| 1 kg | 1 h |\n';

function guideText(overrides: Record<string, string> = {}, body = BODY): string {
  return frontMatter(overrides) + body;
}

function problemsOf(fn: () => unknown): string[] {
  try {
    fn();
  } catch (error) {
    if (error instanceof GuideError) return error.problems;
    throw error;
  }
  return [];
}

/** A throwaway repo root with the given guide files. */
function tempRoot(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), 'guides-'));
  for (const [rel, text] of Object.entries(files)) {
    const file = path.join(root, 'content', rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  return root;
}

// ---- Rules, against small made-up guides ----

test('a well-formed guide parses, drops its own h1 and renders its table', () => {
  const guide = parseGuide(guideText(), 'roast-conductor', 'a-test-guide');
  assert.equal(guide.title, 'A test guide');
  assert.equal(guide.route, '/roast-conductor/guides/a-test-guide');
  assert.equal(guide.status, 'draft');
  assert.doesNotMatch(guide.html, /<h1/);
  assert.match(guide.html, /<div class="rc-table-wrap"><table>/);
  assert.match(guide.html, /<td>1 kg<\/td>/);
});

test('every missing required field is named', () => {
  for (const field of ['title', 'description', 'slug', 'route', 'app', 'primaryKeyword', 'campaign', 'status', 'updated']) {
    const problems = problemsOf(() => parseGuide(guideText({ [field]: '' }), 'roast-conductor', 'a-test-guide'));
    assert.ok(problems.some((p) => p.includes(`needs ${field}`)), `${field}: ${problems.join('; ')}`);
  }
  const noSources = problemsOf(() => parseGuide(guideText({ sources: '' }), 'roast-conductor', 'a-test-guide'));
  assert.ok(noSources.some((p) => p.includes('needs sources')));
});

test('slug, route and app must match where the file sits', () => {
  const problems = problemsOf(() =>
    parseGuide(guideText({ slug: 'other', route: '/loop-year/guides/other', app: 'loop-year' }), 'roast-conductor', 'a-test-guide'),
  );
  assert.equal(problems.length, 3, problems.join('; '));
});

test('status, dates, sources and description are checked', () => {
  assert.ok(problemsOf(() => parseGuide(guideText({ status: 'live' }), 'roast-conductor', 'a-test-guide')).length > 0);
  assert.ok(problemsOf(() => parseGuide(guideText({ updated: '2026-13-40' }), 'roast-conductor', 'a-test-guide')).length > 0);
  assert.ok(
    problemsOf(() =>
      parseGuide(guideText({ sources: '\n  - title: "A source"\n    url: http://example.com\n    checked: soon' }), 'roast-conductor', 'a-test-guide'),
    ).length === 2,
  );
  assert.ok(problemsOf(() => parseGuide(guideText({ sources: '[]' }), 'roast-conductor', 'a-test-guide')).length > 0);
  assert.deepEqual(problemsOf(() => parseGuide(guideText({ sources: '[]', 'source-note': '"Arithmetic only."' }), 'roast-conductor', 'a-test-guide')), []);
  assert.ok(problemsOf(() => parseGuide(guideText({ description: `"${'x'.repeat(171)}"` }), 'roast-conductor', 'a-test-guide')).length > 0);
});

test('source urls must parse as https with a real hostname (#142)', () => {
  const withUrl = (url: string) =>
    guideText({ sources: `\n  - title: "A source"\n    url: ${JSON.stringify(url)}\n    checked: 2026-12-12` });
  assert.deepEqual(problemsOf(() => parseGuide(withUrl('https://www.gov.uk/example'), 'roast-conductor', 'a-test-guide')), []);
  for (const bad of [
    'https:www.gov.uk/example', 'https:\\\\www.gov.uk/example', 'https://www.gov.uk\\example',
    '  https://www.gov.uk/example', 'https://www.gov.uk/example  ', 'https://www.gov.uk/foo bar',
    'https://www.gov.uk/foo\nbar', 'https://exa\tmple.com/a', 'https://example.com/\x00', 'https://example.com/\x7f',
    'https://?', 'https://', 'https://nodot', 'https://6/fh0', 'https://.', 'https://..', 'http://example.com']) {
    const problems = problemsOf(() => parseGuide(withUrl(bad), 'roast-conductor', 'a-test-guide'));
    assert.ok(problems.some((p) => p.includes('needs an https url')), `${bad}: ${problems.join('; ')}`);
  }
});

test('HowTo step text keeps inline code exactly as written (#142)', () => {
  const body = '\n# A test guide\n\n## Step 1: name it\n\nSet `file_name` and *emphasis* in the config.\n';
  assert.deepEqual(howToSteps(body), [{ name: 'Name it', text: 'Set file_name and emphasis in the config.' }]);
});

for (const [kind, input, expected] of [
  ['wrapped code', '`file_\nname`', 'file_ name'],
  ['double backticks', '``foo `bar_baz` qux``', 'foo `bar_baz` qux'],
  ['literal NULs', '\x000\x00', '\x000\x00'],
]) {
  test(`HowTo preserves ${kind} (#142)`, () => {
    assert.equal(howToSteps('## Step 1: test\n\n' + input)[0].text, expected);
  });
}

test('a malformed closing fence does not close the front matter (#142)', () => {
  const text = '---\ntitle: "A test guide"\n---oops\n# A test guide\n\nText.\n';
  const problems = problemsOf(() => parseGuide(text, 'roast-conductor', 'a-test-guide'));
  assert.ok(problems.some((p) => p.includes('no front matter')), problems.join('; '));
  // A well-formed fence still parses.
  assert.equal(parseGuide(guideText(), 'roast-conductor', 'a-test-guide').title, 'A test guide');
});

test('description length counts user-perceived characters, not UTF-16 units (#142)', () => {
  const emoji = '\u{1F600}';
  for (const cluster of ['e\u0301', '👨‍👩‍👧‍👦']) {
    assert.equal(parseGuide(guideText({ description: JSON.stringify(cluster.repeat(170)) }), 'roast-conductor', 'a-test-guide').description, cluster.repeat(170));
  }
  // 86 emoji are 172 UTF-16 units but only 86 characters.
  assert.deepEqual(problemsOf(() => parseGuide(guideText({ description: `"${emoji.repeat(86)}"` }), 'roast-conductor', 'a-test-guide')), []);
  // 171 emoji really are over the 170 limit.
  assert.ok(problemsOf(() => parseGuide(guideText({ description: `"${emoji.repeat(171)}"` }), 'roast-conductor', 'a-test-guide')).length > 0);
});

test('guides with the same updated date sort by title, not file name (#142)', () => {
  // File names sort opposite to titles, so dropping the title tie-break would flip the order.
  const root = tempRoot({
    'roast-conductor/guides/a-first.md': guideText(
      { title: '"Zeta guide"', slug: 'a-first', route: '/roast-conductor/guides/a-first', campaign: 'guide-zeta' },
      '\n# Zeta guide\n\nText.\n',
    ),
    'roast-conductor/guides/z-last.md': guideText(
      { title: '"Alpha guide"', slug: 'z-last', route: '/roast-conductor/guides/z-last', campaign: 'guide-alpha' },
      '\n# Alpha guide\n\nText.\n',
    ),
  });
  assert.deepEqual(loadGuides('roast-conductor', root).map((g) => g.slug), ['z-last', 'a-first']);
});

test('campaign tokens follow Apple\'s 30-character limit', () => {
  assert.ok(problemsOf(() => parseGuide(guideText({ campaign: 'guide-turkey-cooking-and-defrosting' }), 'roast-conductor', 'a-test-guide')).length > 0);
  assert.ok(problemsOf(() => parseGuide(guideText({ campaign: '"guide test"' }), 'roast-conductor', 'a-test-guide')).length > 0);
  assert.deepEqual(problemsOf(() => parseGuide(guideText({ campaign: 'x'.repeat(30) }), 'roast-conductor', 'a-test-guide')), []);
});

test('the body must open with the exact title and have one h1', () => {
  assert.ok(problemsOf(() => parseGuide(guideText({}, '\n# Another title\n\nText.\n'), 'roast-conductor', 'a-test-guide')).length > 0);
  assert.ok(problemsOf(() => parseGuide(guideText({}, '\n# A test guide\n\n# Again\n'), 'roast-conductor', 'a-test-guide')).length > 0);
});

test('raw HTML in a guide is escaped, not passed through', () => {
  const html = renderMarkdown('Hello <script>alert(1)</script>\n\n<div onclick="x()">block</div>\n');
  assert.doesNotMatch(html, /<script|<div onclick/);
  assert.match(html, /&lt;script&gt;/);
});

test('drafts produce no route; published guides do', () => {
  const root = tempRoot({
    'roast-conductor/guides/a-test-guide.md': guideText(),
    'roast-conductor/guides/b-published.md': guideText({
      title: '"B published"',
      slug: 'b-published',
      route: '/roast-conductor/guides/b-published',
      campaign: 'guide-b',
      status: 'published',
    }, '\n# B published\n\nText.\n'),
  });
  assert.equal(loadGuides('roast-conductor', root).length, 2);
  assert.deepEqual(publishedGuides('roast-conductor', root).map((g) => g.slug), ['b-published']);
  assert.deepEqual(publishedGuides('loop-year', root), []);
});

test('the App Store link carries the campaign token, and pt once it is set', () => {
  assert.equal(
    appStoreUrl('roast-conductor', 'guide-roast-beef', ''),
    'https://apps.apple.com/app/apple-store/id6821368790?ct=guide-roast-beef&mt=8',
  );
  assert.equal(
    appStoreUrl('roast-conductor', 'guide-roast-beef', '123456'),
    'https://apps.apple.com/app/apple-store/id6821368790?pt=123456&ct=guide-roast-beef&mt=8',
  );
  assert.equal(APPS['loop-year'].appStoreId, null);
  assert.equal(appStoreUrl('loop-year', 'guide-colour-chart', '123456'), null);
});

test('an app that is not out yet links to its waitlist with the campaign as ref', () => {
  assert.equal(appStoreUrl('koinori', 'guide-pitch-pairs'), null);
  assert.equal(waitlistUrl('koinori', 'guide-pitch-pairs'), 'https://koinori.com/?ref=guide-pitch-pairs');
  assert.equal(waitlistUrl('roast-conductor', 'guide-roast-beef'), null);
  assert.equal(waitlistUrl('loop-year', 'guide-colour-chart'), null);
});

test('every guide gets Article and BreadcrumbList JSON-LD; HowTo only from its Step headings', () => {
  const guide = parseGuide(guideText(), 'roast-conductor', 'a-test-guide');
  const data = guideJsonLd(guide) as { '@graph': Record<string, unknown>[] };
  assert.equal(data['@graph'].length, 2);
  const crumbs = data['@graph'][1];
  assert.equal(crumbs['@type'], 'BreadcrumbList');
  assert.deepEqual(
    (crumbs.itemListElement as { item: string }[]).map((entry) => entry.item),
    [
      'https://frazzledproductions.com',
      'https://frazzledproductions.com/roast-conductor',
      'https://frazzledproductions.com/roast-conductor/guides',
      'https://frazzledproductions.com/roast-conductor/guides/a-test-guide',
    ],
  );
  const article = data['@graph'][0];
  assert.equal(article['@type'], 'Article');
  assert.equal(article.headline, 'A test guide');
  assert.equal(article.dateModified, '2026-12-12');
  assert.equal(article.url, 'https://frazzledproductions.com/roast-conductor/guides/a-test-guide');

  const stepsBody = '\n# A test guide\n\n## Step 1: weigh it\n\nPut it on the **scales**.\n\n## Not a step\n\nText.\n\n## Step 2: do [the sum](/x)\n\nMultiply.\n';
  assert.deepEqual(howToSteps(stepsBody), [
    { name: 'Weigh it', text: 'Put it on the scales.' },
    { name: 'Do the sum', text: 'Multiply.' },
  ]);
  const howTo = parseGuide(guideText({ howTo: 'true' }, stepsBody), 'roast-conductor', 'a-test-guide');
  const graph = (guideJsonLd(howTo) as { '@graph': Record<string, unknown>[] })['@graph'];
  assert.equal(graph[2]['@type'], 'HowTo');
  assert.equal((graph[2].step as unknown[]).length, 2);
  assert.ok(problemsOf(() => parseGuide(guideText({ howTo: 'true' }), 'roast-conductor', 'a-test-guide')).length > 0);
});

test('dates read the same on every machine', () => {
  assert.equal(formatGuideDate('2026-12-12'), '12 December 2026');
});

// ---- Every real guide in content/ ----

const allGuides = GUIDE_APPS.flatMap((app) => loadGuides(app, repoRoot));
const guideRoutes = new Map(allGuides.map((guide) => [guide.route, guide]));

const KNOWN_CONTENT_FILES = new Set(['app-facts.json']);

test('content/ holds only guide folders for known apps, and every .md file in them is a guide', () => {
  const contentDir = path.join(repoRoot, 'content');
  if (!existsSync(contentDir)) return;
  for (const app of readdirSync(contentDir)) {
    if (KNOWN_CONTENT_FILES.has(app)) continue;
    assert.ok((GUIDE_APPS as readonly string[]).includes(app), `content/${app} is not a known app`);
    const files = readdirSync(path.join(contentDir, app, 'guides'));
    assert.equal(files.filter((f) => f.endsWith('.md')).length, loadGuides(app as GuideApp, repoRoot).length);
  }
});

test('every guide has the required front matter and renders', () => {
  // Roast Conductor, Loop Year and Koinori guide counts; change this when a guide is added or removed.
  assert.deepEqual(GUIDE_APPS.map((app) => loadGuides(app, repoRoot).length), [11, 6, 6]);
  for (const guide of allGuides) {
    assert.ok(guide.html.length > 500, `${guide.route} rendered almost nothing`);
    assert.match(guide.html, /<h2>/, `${guide.route} has no h2`);
    assert.doesNotMatch(guide.html, /<h1/, `${guide.route} renders its own h1`);
    if (/^\|.*\|$/m.test(guide.body)) assert.match(guide.html, /<table>/, `${guide.route} has an unrendered table`);
    assert.doesNotMatch(guide.html, /\|---/, `${guide.route} has a table that did not render`);
    const data = JSON.stringify(guideJsonLd(guide));
    assert.match(data, /"@type":"Article"/);
    assert.match(data, /"@type":"BreadcrumbList"/);
  }
});

test('campaign tokens are unique across all guides', () => {
  const tokens = allGuides.map((guide) => guide.campaign);
  assert.equal(new Set(tokens).size, tokens.length);
});

test('no em dashes in any guide (house style)', () => {
  for (const app of GUIDE_APPS) {
    const dir = path.join(repoRoot, 'content', app, 'guides');
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      assert.doesNotMatch(readFileSync(path.join(dir, name), 'utf8'), /\u2014/, `${app}/${name}`);
    }
  }
});

test('internal links go to a page that exists; published guides link only to published guides', () => {
  const pages = new Set<string>([...SITEMAP_PATHS, ...GUIDE_APPS.map((app) => `/${app}/guides`)]);
  for (const guide of allGuides) {
    for (const href of markdownLinks(guide.body)) {
      if (/^https:\/\//.test(href)) continue;
      assert.match(href, /^\//, `${guide.route}: link "${href}" is neither https nor site-relative`);
      const target = href.split('#')[0];
      const linked = guideRoutes.get(target);
      assert.ok(pages.has(target) || linked, `${guide.route}: "${href}" goes nowhere`);
      if (guide.status === 'published' && linked) {
        assert.equal(linked.status, 'published', `${guide.route} links to the draft ${linked.route}`);
      }
    }
  }
});

test('a published guide carries no open review note', () => {
  for (const guide of allGuides.filter((g) => g.status === 'published')) {
    assert.equal(guide.review, null, `${guide.route} still has a review note`);
  }
});
