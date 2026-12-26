// Deterministic property and invariant tests for the site's pure TypeScript logic.
// Run with `npm test` (Node's built-in test runner, zero external test dependencies).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stringify as stringifyYaml } from 'yaml';
import {
  APPS,
  GUIDE_APPS,
  GuideError,
  SITE,
  appStoreUrl,
  formatGuideDate,
  guideJsonLd,
  howToSteps,
  markdownLinks,
  parseGuide,
  renderMarkdown,
  splitFrontMatter,
  waitlistUrl,
  type GuideApp,
  type GuideStatus,
} from '../app/lib/guides.ts';
import { EVENT_NAMES, handleEvent, sendEvent, type EventEnv, type EventName } from '../app/lib/events.ts';
import { serialiseJsonLd } from '../app/lib/json-ld.ts';
import { guideEntries } from '../app/sitemap.ts';
import { checkProperty, checkPropertyAsync, createRng, type Rng } from './property.ts';

const ITERATIONS = 500;
const SLUG_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';
const CAMPAIGN_START = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const CAMPAIGN_REST = `${CAMPAIGN_START}._~-`;
const SAFE_TEXT_CHARS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ,.:;!()/-éü£日本語';
const ADVERSARIAL_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789/?#&=_%:+;<>[]"\'\\ \t日本語🔥';
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function genValidSlug(rng: Rng): string {
  const parts = rng.int(1, 4);
  const segs: string[] = [];
  for (let i = 0; i < parts; i++) segs.push(rng.string(SLUG_CHARS, 1, 8));
  return segs.join('-');
}

function genValidCampaign(rng: Rng): string {
  const first = rng.string(CAMPAIGN_START, 1, 1);
  const rest = rng.string(CAMPAIGN_REST, 0, 29);
  return first + rest;
}

function genRealDate(rng: Rng): { iso: string; year: number; month: number; day: number } {
  const year = rng.int(1970, 2099);
  const month = rng.int(1, 12);
  const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const day = rng.int(1, maxDay);
  return { iso: `${year}-${pad2(month)}-${pad2(day)}`, year, month, day };
}

function genNonEmptyText(rng: Rng, minLength: number, maxLength: number): string {
  const raw = rng.string(SAFE_TEXT_CHARS, minLength, maxLength).trim();
  return raw.length > 0 ? raw : 'Guide';
}

function buildValidGuideDoc(
  rng: Rng,
  overrides: {
    app?: GuideApp;
    slug?: string;
    title?: string;
    description?: string;
    status?: GuideStatus;
    updated?: string;
    howTo?: boolean;
  } = {},
) {
  const app = overrides.app ?? rng.pick(GUIDE_APPS);
  const slug = overrides.slug ?? genValidSlug(rng);
  const route = `/${app}/guides/${slug}`;
  const title = overrides.title ?? genNonEmptyText(rng, 3, 45).replace(/\s+/g, ' ');
  const description = overrides.description ?? genNonEmptyText(rng, 5, 165).slice(0, 170);
  const primaryKeyword = genNonEmptyText(rng, 3, 25);
  const secondaryCount = rng.int(0, 3);
  const secondaryKeywords = Array.from({ length: secondaryCount }, () => genNonEmptyText(rng, 2, 18));
  const campaign = genValidCampaign(rng);
  const status: GuideStatus = overrides.status ?? rng.pick(['draft', 'published']);
  const updated = overrides.updated ?? genRealDate(rng).iso;
  const howTo = overrides.howTo ?? rng.bool(0.35);
  const hasReview = rng.bool(0.25);
  const review = hasReview ? genNonEmptyText(rng, 4, 30) : undefined;
  const useSources = rng.bool(0.75);
  const sources = useSources
    ? Array.from({ length: rng.int(1, 3) }, () => ({
        title: genNonEmptyText(rng, 3, 30),
        url: `https://example.org/${genValidSlug(rng)}`,
        checked: genRealDate(rng).iso,
      }))
    : [];

  const frontMatterObj: Record<string, unknown> = {
    title,
    description,
    slug,
    route,
    app,
    primaryKeyword,
    secondaryKeywords,
    campaign,
    status,
    updated,
    sources,
  };
  if (!useSources) frontMatterObj['source-note'] = 'Arithmetic only.';
  if (howTo) frontMatterObj.howTo = true;
  if (review !== undefined) frontMatterObj.review = review;

  const yamlBlock = stringifyYaml(frontMatterObj).trimEnd();
  const bodySections: string[] = [`# ${title}`, '', `Intro paragraph for ${slug} with a [safe link](${APPS[app].path}).`];
  if (howTo) {
    const stepCount = rng.int(2, 4);
    for (let s = 1; s <= stepCount; s++) {
      bodySections.push('', `## Step ${s}: prepare step ${s}`, '', `Do action ${s} carefully.`);
    }
  } else {
    bodySections.push('', '## Details', '', '| Item | Value |', '| --- | --- |', '| Alpha | 1 |');
  }
  const bodyText = bodySections.join('\n') + '\n';
  const lfDoc = `---\n${yamlBlock}\n---\n\n${bodyText}`;
  return { app, slug, route, title, description, campaign, status, updated, howTo, review: review ?? null, lfDoc };
}

test('property helper replays identical sequences for a seed and reports seed, iteration and input on failure (500 inputs)', () => {
  const first = createRng(1337);
  const second = createRng(1337);
  for (let i = 0; i < 50; i++) {
    assert.equal(first.next(), second.next());
  }

  // Fails on a chosen iteration and returns the message, with the input that iteration was given.
  const failOn = (seed: number, failAt: number): { message: string; input: unknown } => {
    let seen: unknown;
    try {
      checkProperty(
        { iterations: 20, seed },
        (rng) => ({ n: rng.int(0, 100), tag: rng.pick(['a', 'b', 'c']) }),
        (input, iteration) => {
          seen = input;
          if (iteration === failAt) throw new Error('boom');
        },
      );
    } catch (error) {
      return { message: (error as Error).message, input: seen };
    }
    return assert.fail('the failing property did not throw');
  };
  checkProperty(
    { iterations: ITERATIONS, seed: 424242 },
    (rng) => ({ seed: rng.int(0, 0xffffffff), failAt: rng.int(0, 19) }),
    ({ seed, failAt }) => {
      const failure = failOn(seed, failAt);
      assert.equal(
        failure.message,
        `Property failed on iteration ${failAt} (seed=${seed}) for input ${JSON.stringify(failure.input)}: boom`,
      );
      assert.deepEqual(failOn(seed, failAt), failure);
    },
  );
});

test('splitFrontMatter round-trips YAML and body across LF/CRLF and ignores later horizontal rules (500 inputs)', () => {
  checkProperty(
    { iterations: ITERATIONS, seed: 1001 },
    (rng) => ({
      title: genNonEmptyText(rng, 1, 40),
      count: rng.int(0, 999),
      eol: rng.bool() ? '\n' : '\r\n',
      hasRule: rng.bool(),
      bodyLine: genNonEmptyText(rng, 1, 60),
      missingOpening: rng.bool(0.15),
    }),
    (input) => {
      const yaml = stringifyYaml({ title: input.title, count: input.count }).trimEnd().replace(/\n/g, input.eol);
      const body = input.hasRule
        ? `${input.bodyLine}${input.eol}${input.eol}---${input.eol}${input.eol}after rule`
        : input.bodyLine;
      if (input.missingOpening) {
        assert.equal(splitFrontMatter(`no-delimiter${input.eol}${body}`), null);
        return;
      }
      const doc = `---${input.eol}${yaml}${input.eol}---${input.eol}${body}`;
      const first = splitFrontMatter(doc);
      const second = splitFrontMatter(doc);
      assert.deepEqual(first, second);
      assert.ok(first !== null);
      assert.deepEqual(first.data, { title: input.title, count: input.count });
      assert.equal(first.body, body);
    },
  );
});

test('parseGuide accepts valid guides deterministically and treats LF and CRLF identically (500 inputs)', () => {
  checkProperty(
    { iterations: ITERATIONS, seed: 1002 },
    (rng) => buildValidGuideDoc(rng),
    (input) => {
      const crlfDoc = input.lfDoc.replace(/\n/g, '\r\n');
      const fromLf = parseGuide(input.lfDoc, input.app, input.slug);
      const fromCrlf = parseGuide(crlfDoc, input.app, input.slug);

      assert.deepEqual(fromCrlf, fromLf);
      assert.equal(fromLf.app, input.app);
      assert.equal(fromLf.slug, input.slug);
      assert.equal(fromLf.route, input.route);
      assert.equal(fromLf.title, input.title);
      assert.equal(fromLf.status, input.status);
      assert.equal(fromLf.updated, input.updated);
      assert.equal(fromLf.campaign, input.campaign);
      assert.equal(fromLf.howTo, input.howTo);
      assert.equal(fromLf.review, input.review);
      assert.doesNotMatch(fromLf.html, /<h1[\s>]/);
      assert.ok(fromLf.html.length > 0);
    },
  );
});

test('guide citation URLs preserve valid HTTPS and reject malformed input (500 inputs)', () => {
  checkProperty(
    { iterations: ITERATIONS, seed: 14201 },
    (rng) => {
      const host = genValidSlug(rng);
      const path = genValidSlug(rng);
      const url = `https://${host}.org/${path}`;
      const bad = rng.pick([
        url.replace('//', ''), url.replace('//', '\\\\'), url + '\\x', ' ' + url, url + ' ',
        url + rng.pick([' ', '\t', '\n', '\x00', '\x1f', '\x7f']) + 'x',
        url.replace('.org', ''), url.replace('//', '//.'), url.replace('.org', '.org.'),
        url.replace('https:', rng.pick(['http:', 'ftp:'])),
      ]);
      return { base: buildValidGuideDoc(rng), url, bad };
    },
    ({ base, url, bad }) => {
      const parse = (value: string) => parseGuide(base.lfDoc.replace(
        /^sources:[\s\S]*?(?=^[a-zA-Z-]+:|^---)/m,
        stringifyYaml({ sources: [{ title: 'Source', url: value, checked: '2026-12-12' }] }),
      ), base.app, base.slug);
      assert.equal(parse(url).sources[0].url, url);
      assert.throws(() => parse(bad), /needs an https url/);
    },
  );
});

test('closing fences require a line break or EOF (500 inputs)', () => {
  checkProperty(
    { iterations: ITERATIONS, seed: 14202 },
    (rng) => ({ eol: rng.pick(['\n', '\r\n']), suffix: rng.pick([' ', 'x', '-', '\t']) + genValidSlug(rng) }),
    ({ eol, suffix }) => {
      const fence = `---${eol}title: Test${eol}---`;
      assert.equal(splitFrontMatter(fence + suffix + eol), null);
      assert.deepEqual(splitFrontMatter(fence), { data: { title: 'Test' }, body: '' });
      assert.deepEqual(splitFrontMatter(fence + eol + 'Body'), { data: { title: 'Test' }, body: 'Body' });
    },
  );
});

test('guide descriptions accept up to 170 graphemes (500 inputs)', () => {
  checkProperty(
    { iterations: ITERATIONS, seed: 14203 },
    (rng) => {
      const count = rng.int(168, 172);
      const description = Array.from({ length: count }, () => rng.pick(['a', 'e\u0301', '👨‍👩‍👧‍👦', '😀'])).join('');
      return { count, description, base: buildValidGuideDoc(rng, { description }) };
    },
    ({ count, description, base }) => {
      const parse = () => parseGuide(base.lfDoc, base.app, base.slug);
      if (count > 170) assert.throws(parse, new RegExp(`description is ${count} characters`));
      else assert.equal(parse().description, description);
    },
  );
});

test('parseGuide rejects traversal slugs, bad dates, oversized fields, unsafe sources and malformed YAML with GuideError (500 inputs)', () => {
  const invalidKinds = [
    'traversal_slug',
    'bad_date',
    'long_description',
    'bad_campaign',
    'unsafe_source_url',
    'mismatched_route',
    'malformed_yaml',
    'non_object_yaml',
    'tostring_object_yaml',
    'extra_h1',
  ] as const;

  checkProperty(
    { iterations: ITERATIONS, seed: 1003 },
    (rng) => {
      const kind = rng.pick(invalidKinds);
      const base = buildValidGuideDoc(rng, { howTo: false });
      return { kind, base, noise: rng.string(SLUG_CHARS, 1, 10), day: rng.int(32, 99), month: rng.int(13, 29) };
    },
    (input) => {
      let doc = input.base.lfDoc;
      let fileSlug = input.base.slug;

      switch (input.kind) {
        case 'traversal_slug':
          fileSlug = `../${input.noise}/secret`;
          break;
        case 'bad_date':
          doc = doc.replace(`updated: ${input.base.updated}`, `updated: 2025-${pad2(input.month)}-${pad2(input.day)}`);
          break;
        case 'long_description':
          doc = doc.replace(/^description:.*$/m, `description: "${'a'.repeat(171)}"`);
          break;
        case 'bad_campaign':
          doc = doc.replace(/^campaign:.*$/m, `campaign: "${'c'.repeat(31)}"`);
          break;
        case 'unsafe_source_url':
          doc = doc.replace(/^sources:[\s\S]*?(?=^[a-zA-Z-]+:|^---)/m, 'sources:\n  - title: Bad\n    url: javascript:alert(1)\n    checked: 2026-12-12\n');
          break;
        case 'mismatched_route':
          doc = doc.replace(`route: ${input.base.route}`, `route: /${input.base.app}/guides/other-${input.noise}`);
          break;
        case 'malformed_yaml':
          doc = `---\ntitle: [unclosed-${input.noise}\n---\n\n# Broken\n`;
          break;
        case 'non_object_yaml':
          doc = `---\n- ${input.noise}\n- two\n---\n\n# List\n`;
          break;
        case 'tostring_object_yaml':
          doc = `---\ntitle:\n  toString: 1\nslug:\n  toString: 1\n---\n\n# Obj\n`;
          break;
        case 'extra_h1':
          doc = `${doc}\n# Second heading ${input.noise}\n`;
          break;
      }

      let thrown: unknown = null;
      try {
        parseGuide(doc, input.base.app, fileSlug);
      } catch (error) {
        thrown = error;
      }
      assert.ok(
        thrown instanceof GuideError,
        `expected GuideError for ${input.kind}, got ${thrown instanceof Error ? `${thrown.name}: ${thrown.message}` : String(thrown)}`,
      );
      assert.ok(thrown.problems.length > 0);
    },
  );
});

test('renderMarkdown neutralises raw HTML and unsafe URL schemes while wrapping GFM tables (500 inputs)', () => {
  const htmlPayloads = [
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '<svg/onload=alert(1)>',
    '<iframe src="https://evil.example"></iframe>',
    '<style>body{display:none}</style>',
    '<!-- <script>alert(1)</script> -->',
    '<a href="javascript:alert(1)" onclick="x()">click</a>',
  ] as const;

  const unsafeHrefs = [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    '  javascript:alert(1)',
    '&#106;avascript:alert(1)',
    '&#x6a;avascript:alert(1)',
    'vbscript:msgbox(1)',
    'data:text/html,<script>alert(1)</script>',
    '//evil.example/payload',
    '/\\evil.example/payload',
  ] as const;

  checkProperty(
    { iterations: ITERATIONS, seed: 1004 },
    (rng) => ({
      htmlPayload: rng.pick(htmlPayloads),
      unsafeHref: rng.pick(unsafeHrefs),
      linkLabel: genNonEmptyText(rng, 2, 20),
      includeImage: rng.bool(),
      includeTable: rng.bool(),
      safePath: `/${genValidSlug(rng)}`,
      unicodeText: genNonEmptyText(rng, 2, 30),
    }),
    (input) => {
      const parts = [
        `## ${input.unicodeText}`,
        '',
        `Inline HTML ${input.htmlPayload} and [bad link](${input.unsafeHref}) and [good link](${input.safePath}).`,
      ];
      if (input.includeImage) {
        parts.push('', `![alt <script>](${input.unsafeHref})`);
      }
      if (input.includeTable) {
        parts.push('', '| Col A | Col B |', '| --- | --- |', `| ${input.linkLabel} | 42 |`);
      }
      const source = parts.join('\n');
      const rendered = renderMarkdown(source);
      assert.equal(rendered, renderMarkdown(source));

      assert.doesNotMatch(rendered, /<(?:script|iframe|svg|style)\b/i);
      assert.doesNotMatch(rendered, /<[a-z][^>]*\son[a-z]+\s*=/i);
      assert.doesNotMatch(rendered, /\b(?:href|src)\s*=\s*"\s*(?:javascript:|vbscript:|data:|&#|\/\/|\/\\)/i);
      assert.match(rendered, new RegExp(`<a href="${input.safePath}">good link</a>`));

      if (input.includeTable) {
        const opens = (rendered.match(/<div class="rc-table-wrap"><table>/g) ?? []).length;
        const closes = (rendered.match(/<\/table><\/div>/g) ?? []).length;
        const bareTables = (rendered.match(/<table>/g) ?? []).length;
        assert.equal(opens, bareTables);
        assert.equal(closes, bareTables);
        assert.ok(opens >= 1);
      }
    },
  );
});

test('parseGuide names every unsafe or relative link and image, and accepts safe ones (500 inputs)', () => {
  const badTargets = [
    'javascript:alert(1)',
    '&#106;avascript:alert(1)',
    'vbscript:msgbox(1)',
    'data:text/html,x',
    '//evil.example/payload',
    '/\\evil.example/payload',
    'tel:+442045142837',
    '?q=1',
    './sibling',
    '../parent',
  ] as const;

  checkProperty(
    { iterations: ITERATIONS, seed: 1011 },
    (rng) => {
      const slug = genValidSlug(rng);
      const good = [`/${slug}`, `#${slug}`, `https://example.org/${slug}`, 'mailto:hello@example.org'];
      return {
        base: buildValidGuideDoc(rng),
        links: Array.from({ length: rng.int(0, 3) }, () => {
          const bad = rng.bool();
          return { bad, href: bad ? rng.pick([...badTargets, `guides/${slug}`]) : rng.pick(good) };
        }),
        // An image cannot be a mailto: link, so that target is unsafe here and safe above.
        image: rng.pick([null, { bad: false, href: `/${slug}.png` }, { bad: true, href: rng.pick([...badTargets, good[3]]) }]),
        inTable: rng.bool(),
        reference: rng.bool(),
      };
    },
    (input) => {
      const added = input.links.map(({ href }, index) => {
        const link = input.reference ? `[link][ref${index}]` : `[link](${href})`;
        const definition = input.reference ? `\n\n[ref${index}]: ${href}` : '';
        return (input.inTable ? `| Where |\n| --- |\n| ${link} |` : `See ${link}.`) + definition;
      });
      if (input.image) added.push(`![picture](${input.image.href})`);
      const doc = `${input.base.lfDoc}\n${added.join('\n\n')}\n`;

      const expected = [
        ...input.links.filter((link) => link.bad).map((link) => `link "${link.href}"`),
        ...(input.image?.bad ? [`image "${input.image.href}"`] : []),
      ];
      let problems: string[] = [];
      try {
        parseGuide(doc, input.base.app, input.base.slug);
      } catch (error) {
        assert.ok(error instanceof GuideError, String(error));
        problems = error.problems;
      }
      assert.deepEqual(problems.map((problem) => problem.replace(/ must be .*$/, '')), expected);
    },
  );
});

test('markdownLinks and howToSteps extract links and numbered steps without throwing (500 inputs)', () => {
  checkProperty(
    { iterations: ITERATIONS, seed: 1005 },
    (rng) => {
      const linkCount = rng.int(0, 4);
      const expectedLinks = Array.from({ length: linkCount }, (_, idx) =>
        rng.bool() ? `/${genValidSlug(rng)}#s${idx}` : `https://example.org/${genValidSlug(rng)}`,
      );
      const stepCount = rng.int(1, 4);
      const steps = Array.from({ length: stepCount }, (_, idx) => ({
        n: idx + 1,
        title: `check item ${idx + 1}`,
        code: rng.pick(['file_name', 'a*b', 'file_\nname', 'foo `bar_baz` qux']),
        empty: idx > 0 && rng.bool(0.2),
      }));
      return { expectedLinks, steps, noise: rng.string(ADVERSARIAL_CHARS, 0, 20) };
    },
    (input) => {
      const lines: string[] = [];
      for (const href of input.expectedLinks) {
        lines.push(`See [link](${href}).`, '');
      }
      lines.push('## Overview', '', 'Not a numbered step.', '', '### Step 99: wrong heading depth', '', 'Ignored.', '');
      for (const step of input.steps) {
        lines.push(`## Step ${step.n}: ${step.title}`, '');
        if (!step.empty) {
          const ticks = step.code.includes('`') ? '``' : '`';
          lines.push(`Use **bold** and ${ticks}${step.code}${ticks} with [*help*](/help).`, '');
        }
      }
      const md = lines.join('\n');

      assert.deepEqual(markdownLinks(md), [...input.expectedLinks, ...input.steps.filter((s) => !s.empty).map(() => '/help')]);

      const extracted = howToSteps(md);
      const expectedSteps = input.steps.filter((s) => !s.empty);
      assert.equal(extracted.length, expectedSteps.length);
      for (let i = 0; i < expectedSteps.length; i++) {
        assert.equal(extracted[i].name, `Check item ${expectedSteps[i].n}`);
        assert.equal(extracted[i].text, `Use bold and ${expectedSteps[i].code.replace('\n', ' ')} with help.`);
      }

      // Arbitrary noisy input must never throw.
      assert.ok(Array.isArray(markdownLinks(input.noise)));
      assert.ok(Array.isArray(howToSteps(input.noise)));
    },
  );
});

test('appStoreUrl and waitlistUrl isolate query parameters and preserve origin and path (500 inputs)', () => {
  checkProperty(
    { iterations: ITERATIONS, seed: 1006 },
    (rng) => ({
      app: rng.pick(GUIDE_APPS),
      campaign: rng.string(ADVERSARIAL_CHARS, 0, 40),
      providerToken: rng.bool() ? '' : rng.string(ADVERSARIAL_CHARS, 1, 20),
    }),
    (input) => {
      const info = APPS[input.app];
      const store = appStoreUrl(input.app, input.campaign, input.providerToken);
      assert.equal(store, appStoreUrl(input.app, input.campaign, input.providerToken));

      if (info.appStoreId === null) {
        assert.equal(store, null);
      } else {
        assert.ok(store !== null);
        const parsed = new URL(store);
        assert.equal(parsed.origin, 'https://apps.apple.com');
        assert.equal(parsed.pathname, `/app/apple-store/id${info.appStoreId}`);
        assert.equal(parsed.hash, '');
        assert.equal(parsed.searchParams.get('ct'), input.campaign);
        assert.equal(parsed.searchParams.get('mt'), '8');
        const keys = [...parsed.searchParams.keys()];
        if (input.providerToken) {
          assert.equal(parsed.searchParams.get('pt'), input.providerToken);
          assert.deepEqual(keys, ['pt', 'ct', 'mt']);
        } else {
          assert.equal(parsed.searchParams.get('pt'), null);
          assert.deepEqual(keys, ['ct', 'mt']);
        }
      }

      const wait = waitlistUrl(input.app, input.campaign);
      assert.equal(wait, waitlistUrl(input.app, input.campaign));
      if (info.waitlistUrl === null) {
        assert.equal(wait, null);
      } else {
        assert.ok(wait !== null);
        const parsed = new URL(wait);
        const base = new URL(info.waitlistUrl);
        assert.equal(parsed.origin, base.origin);
        assert.equal(parsed.pathname, base.pathname);
        assert.equal(parsed.hash, '');
        assert.equal(parsed.searchParams.get('ref'), input.campaign);
        assert.deepEqual([...parsed.searchParams.keys()], ['ref']);
      }
    },
  );
});

test('guideJsonLd and formatGuideDate produce deterministic SEO metadata and UTC dates (500 inputs)', () => {
  checkProperty(
    { iterations: ITERATIONS, seed: 1007 },
    (rng) => ({
      doc: buildValidGuideDoc(rng),
      date: genRealDate(rng),
    }),
    (input) => {
      const guide = parseGuide(input.doc.lfDoc, input.doc.app, input.doc.slug);
      const ld = guideJsonLd(guide) as { '@context': string; '@graph': Record<string, unknown>[] };
      assert.deepEqual(ld, guideJsonLd(guide));
      assert.equal(ld['@context'], 'https://schema.org');
      assert.equal(ld['@graph'].length, guide.howTo ? 3 : 2);

      const article = ld['@graph'][0];
      assert.equal(article['@type'], 'Article');
      assert.equal(article.headline, guide.title);
      assert.equal(article.description, guide.description);
      assert.equal(article.dateModified, guide.updated);
      assert.equal(article.inLanguage, 'en-GB');
      assert.equal(article.url, `${SITE}${guide.route}`);

      const crumbs = ld['@graph'][1].itemListElement as Array<{ position: number; item: string }>;
      assert.deepEqual(
        crumbs.map((c) => c.position),
        [1, 2, 3, 4],
      );
      for (const crumb of crumbs) {
        assert.ok(crumb.item.startsWith(SITE));
      }

      if (guide.howTo) {
        const howTo = ld['@graph'][2];
        assert.equal(howTo['@type'], 'HowTo');
        const steps = howTo.step as Array<{ position: number; name: string; text: string }>;
        assert.ok(steps.length >= 2);
        steps.forEach((step, idx) => {
          assert.equal(step.position, idx + 1);
          assert.ok(step.name.length > 0);
          assert.ok(step.text.length > 0);
        });
      }

      const formatted = formatGuideDate(input.date.iso);
      assert.equal(formatted, formatGuideDate(input.date.iso));
      assert.equal(formatted, `${input.date.day} ${MONTHS[input.date.month - 1]} ${input.date.year}`);
    },
  );
});

test('serialiseJsonLd keeps hostile guide text inside the script element and loses nothing (500 inputs)', () => {
  const payloads = ['</script><script>alert(1)</script>', '</SCRIPT >', '<!--<script>', '<', '<img src=x onerror=alert(1)>'];
  checkProperty(
    { iterations: ITERATIONS, seed: 1012 },
    (rng) => {
      const hostile = () => `Guide ${rng.string(SLUG_CHARS, 0, 8)}${rng.pick(payloads)}${rng.string(SLUG_CHARS, 0, 8)}`;
      return buildValidGuideDoc(rng, { title: hostile(), description: hostile() });
    },
    (input) => {
      const ld = guideJsonLd(parseGuide(input.lfDoc, input.app, input.slug));
      assert.ok(JSON.stringify(ld).includes('<'), 'the hostile text must reach the JSON-LD');
      const serialised = serialiseJsonLd(ld);
      assert.ok(!serialised.includes('<'));
      assert.deepEqual(JSON.parse(serialised), ld);
    },
  );
});

test('every JSON-LD script in app/ is written with serialiseJsonLd', () => {
  const appDir = fileURLToPath(new URL('../app', import.meta.url));
  let scripts = 0;
  for (const name of readdirSync(appDir, { recursive: true, encoding: 'utf8' })) {
    if (!name.endsWith('.tsx')) continue;
    const source = readFileSync(path.join(appDir, name), 'utf8');
    const found = source.match(/application\/ld\+json/g)?.length ?? 0;
    const escaped = source.match(/__html: serialiseJsonLd\(/g)?.length ?? 0;
    assert.equal(escaped, found, `${name}: JSON-LD must go through serialiseJsonLd`);
    scripts += found;
  }
  assert.ok(scripts > 0, 'found no JSON-LD scripts to check');
});

test('handleEvent enforces method, origin, UTF-8 byte limit, allowlist, rate limit and privacy (500 inputs)', async () => {
  const scenarios = [
    'valid',
    'bad_method',
    'bad_origin',
    'missing_origin',
    'over_200_utf8_bytes',
    'over_content_length',
    'bad_json',
    'unknown_name',
    'rate_limited',
    'db_error',
  ] as const;

  await checkPropertyAsync(
    { iterations: ITERATIONS, seed: 1008 },
    (rng) => ({
      scenario: rng.pick(scenarios),
      eventName: rng.pick(EVENT_NAMES) as EventName,
      date: genRealDate(rng),
      hour: rng.int(0, 23),
      minute: rng.int(0, 59),
      badMethod: rng.pick(['GET', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD']),
      badOrigin: rng.pick([
        'https://evil.example',
        'http://frazzledproductions.com',
        'https://frazzledproductions.com:8443',
        'https://frazzledproductions.com/',
        'https://sub.frazzledproductions.com',
        'null',
      ]),
      badName: rng.pick([
        '__proto__',
        'constructor',
        'toString',
        'SUPPORT_CLICK',
        ' support_click ',
        '',
        rng.string(SLUG_CHARS, 1, 15),
      ]),
      extraAscii: rng.string(SLUG_CHARS, 0, 20),
    }),
    async (input) => {
      const dbCalls: unknown[][] = [];
      const limitKeys: string[] = [];
      const env: EventEnv = {
        EVENTS_DB: {
          prepare() {
            return {
              bind(...values: unknown[]) {
                return {
                  async run() {
                    dbCalls.push(values);
                    if (input.scenario === 'db_error') throw new Error('D1 unavailable');
                    return { success: true };
                  },
                };
              },
            };
          },
        },
        EVENT_LIMITER: {
          async limit({ key }) {
            limitKeys.push(key);
            return { success: input.scenario !== 'rate_limited' };
          },
        },
      };

      let method = 'POST';
      let origin: string | null = SITE;
      let body = JSON.stringify({ name: input.eventName, note: input.extraAscii });
      const headers = new Headers({ 'Content-Type': 'application/json' });

      switch (input.scenario) {
        case 'bad_method':
          method = input.badMethod;
          break;
        case 'bad_origin':
          origin = input.badOrigin;
          break;
        case 'missing_origin':
          origin = null;
          break;
        case 'over_200_utf8_bytes':
          // Multi-byte UTF-8 characters exceed 200 bytes even when JS string length is well under 200.
          body = JSON.stringify({ name: input.eventName, pad: '日'.repeat(65) });
          assert.ok(body.length < 200);
          assert.ok(new TextEncoder().encode(body).length > 200);
          break;
        case 'over_content_length':
          headers.set('Content-Length', '201');
          break;
        case 'bad_json':
          body = `{"name": ${input.extraAscii}`;
          break;
        case 'unknown_name':
          body = JSON.stringify({ name: input.badName });
          break;
      }

      if (origin !== null) headers.set('Origin', origin);
      const req = new Request(`${SITE}/api/event`, {
        method,
        headers,
        body: method === 'GET' || method === 'HEAD' ? undefined : body,
      });
      const now = new Date(`${input.date.iso}T${pad2(input.hour)}:${pad2(input.minute)}:00Z`);
      const res = await handleEvent(req, env, now);

      // Universal privacy and response invariants across every outcome.
      assert.equal(res.headers.get('Cache-Control'), 'no-store');
      assert.equal(res.headers.get('Set-Cookie'), null);
      assert.equal(await res.text(), '');

      const expectedStatus: Record<(typeof scenarios)[number], number> = {
        valid: 204,
        bad_method: 405,
        bad_origin: 403,
        missing_origin: 403,
        over_200_utf8_bytes: 400,
        over_content_length: 400,
        bad_json: 400,
        unknown_name: 400,
        rate_limited: 429,
        db_error: 503,
      };
      assert.equal(res.status, expectedStatus[input.scenario]);

      if (input.scenario === 'valid') {
        assert.deepEqual(limitKeys, [input.eventName]);
        assert.deepEqual(dbCalls, [[input.date.iso, input.eventName]]);
      } else if (input.scenario === 'rate_limited') {
        assert.deepEqual(limitKeys, [input.eventName]);
        assert.equal(dbCalls.length, 0);
      } else if (input.scenario === 'db_error') {
        assert.deepEqual(limitKeys, [input.eventName]);
        assert.equal(dbCalls.length, 1);
      } else {
        assert.equal(limitKeys.length, 0);
        assert.equal(dbCalls.length, 0);
      }
    },
  );

  // sendEvent must never throw even if navigator.sendBeacon throws.
  const originalNav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  try {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: {
        sendBeacon() {
          throw new Error('beacon blocked');
        },
      },
    });
    for (const name of EVENT_NAMES) assert.doesNotThrow(() => sendEvent(name));
  } finally {
    if (originalNav) Object.defineProperty(globalThis, 'navigator', originalNav);
  }
});

test('guideEntries lists only published guides in newest-first order on the live domain (500 inputs)', () => {
  // Written in the order the sitemap must use, so the expected order comes from these lists and not
  // from a copy of the production comparator. Few dates, so most cases need the title tie-break.
  const datesNewestFirst = ['2026-12-12', '2026-02-01', '2025-12-31'];
  const titlesInOrder = ['Apple', 'banana', 'Cherry', 'date'];
  const scratchRoot = mkdtempSync(path.join(tmpdir(), 'website-invariants-'));
  for (const app of GUIDE_APPS) {
    mkdirSync(path.join(scratchRoot, 'content', app, 'guides'), { recursive: true });
  }
  try {
    checkProperty(
      { iterations: ITERATIONS, seed: 1010 },
      (rng) => {
        const app = rng.pick(GUIDE_APPS);
        const usedSlugs = new Set<string>();
        const docs: Array<ReturnType<typeof buildValidGuideDoc>> = [];
        for (const updated of datesNewestFirst) {
          for (const title of titlesInOrder) {
            if (!rng.bool(0.3)) continue;
            // Random slugs, so the order the files are read in says nothing about the right order.
            let slug = genValidSlug(rng);
            while (usedSlugs.has(slug)) slug = `${slug}-${docs.length}`;
            usedSlugs.add(slug);
            docs.push(buildValidGuideDoc(rng, { app, slug, title, updated, howTo: false }));
          }
        }
        return { app, docs };
      },
      (input) => {
        const guidesDir = path.join(scratchRoot, 'content', input.app, 'guides');
        const created: string[] = [];
        try {
          for (const doc of input.docs) {
            const filePath = path.join(guidesDir, `${doc.slug}.md`);
            writeFileSync(filePath, doc.lfDoc);
            created.push(filePath);
          }

          const entries = guideEntries(scratchRoot);
          const expectedPublished = input.docs.filter((d) => d.status === 'published');

          if (expectedPublished.length === 0) {
            assert.deepEqual(entries, []);
            return;
          }

          assert.equal(entries.length, expectedPublished.length + 1);
          assert.deepEqual(entries[0], {
            url: `${SITE}/${input.app}/guides`,
            lastModified: expectedPublished[0].updated,
          });
          for (let i = 0; i < expectedPublished.length; i++) {
            assert.deepEqual(entries[i + 1], {
              url: `${SITE}${expectedPublished[i].route}`,
              lastModified: expectedPublished[i].updated,
            });
          }
        } finally {
          for (const filePath of created) unlinkSync(filePath);
        }
      },
    );
  } finally {
    rmSync(scratchRoot, { recursive: true, force: true });
  }
});
