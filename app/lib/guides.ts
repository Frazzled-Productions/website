// Guides: markdown files in content/<app>/guides/, read, checked and rendered during the build.
//
// The site runs on a Cloudflare Worker that cannot read the repo's files at request time, so
// every caller of this module runs at build: generateStaticParams, the prerendered guide and
// index pages, the product pages' guide lists and app/sitemap.ts. Only guides whose `status`
// is `published` reach the site; drafts are checked by the tests but get no route.
// Kept free of Next imports so tests/guides.test.ts can run it under plain Node.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { Marked, type Token, type Tokens } from 'marked';
import { parse as parseYaml } from 'yaml';

export const SITE = 'https://frazzledproductions.com';

/** The app sections that have guides, in the order they appear in the sitemap. */
export const GUIDE_APPS = ['roast-conductor', 'loop-year', 'koinori'] as const;
export type GuideApp = (typeof GUIDE_APPS)[number];

/**
 * Each app's name, page, App Store id and, for an app that is not out yet, its waitlist.
 * Loop Year is not on the App Store yet: set its id once it is live, and its guides gain the
 * App Store link. Koinori has no App Store id either; its guides point to the waitlist on
 * koinori.com instead (the guide's own campaign token rides along as `ref`).
 */
export type AppInfo = { name: string; path: string; appStoreId: string | null; waitlistUrl: string | null };

export const APPS: Record<GuideApp, AppInfo> = {
  'roast-conductor': { name: 'Roast Conductor', path: '/roast-conductor', appStoreId: '6821368790', waitlistUrl: null },
  'loop-year': { name: 'Loop Year', path: '/loop-year', appStoreId: null, waitlistUrl: null },
  koinori: { name: 'Koinori', path: '/koinori', appStoreId: null, waitlistUrl: 'https://koinori.com/' },
};

/**
 * App Store Connect provider token (the `pt` in a campaign link). Apple credits a download to a
 * campaign only when the link carries both `pt` and `ct`, and the token can only be read from
 * App Store Connect, so it is Fraser's to fill in. Empty: links carry `ct` alone.
 */
export const APP_STORE_PROVIDER_TOKEN = '';

export type GuideStatus = 'draft' | 'published';

export type GuideSource = { title: string; url: string; checked: string };

export type HowToStep = { name: string; text: string };

export type Guide = {
  app: GuideApp;
  slug: string;
  route: string;
  title: string;
  description: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  campaign: string;
  status: GuideStatus;
  updated: string;
  sources: GuideSource[];
  howTo: boolean;
  review: string | null;
  /** The markdown body without its opening `# title` line. */
  body: string;
  /** The body rendered to HTML. */
  html: string;
};

/** Thrown when a guide file breaks the rules; the message names the file and every problem. */
export class GuideError extends Error {
  readonly problems: string[];

  constructor(file: string, problems: string[]) {
    super(`${file}: ${problems.join('; ')}`);
    this.name = 'GuideError';
    this.problems = problems;
  }
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
// App Store Connect: up to 30 characters, letters, digits, spaces and listed punctuation. We
// allow a safe subset that needs no URL escaping beyond what URLSearchParams does anyway.
const CAMPAIGN = /^[A-Za-z0-9][A-Za-z0-9._~-]{0,29}$/;
const MAX_CAMPAIGN = 30;
const MAX_DESCRIPTION = 170;

function isRealDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/**
 * A source URL must parse as a URL, use https, and have a real hostname: not empty, not bare
 * punctuation like "https://?", and with at least one dot separating non-empty labels.
 */
function isHttpsSourceUrl(value: string): boolean {
  // URL parsing can silently repair malformed input that the article renders verbatim.
  if (!/^https:\/\/[^\s\x00-\x1f\x7f\\]+$/.test(value)) return false;
  // A numeric host such as "6" would otherwise expand to a dotted IPv4 address.
  const authority = value.slice('https://'.length).split(/[/?#]/, 1)[0];
  if (!authority.slice(authority.lastIndexOf('@') + 1).includes('.')) return false;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:') return false;
  const host = url.hostname;
  if (!host || !host.includes('.')) return false;
  const labels = host.split('.');
  return labels.every((label) => /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label));
}

function isSafeUrl(href: string, allowMailto: boolean): boolean {
  if (/[\u0000-\u001f\u007f]/.test(href)) return false;
  if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith('/\\')) return true;
  if (href.startsWith('#')) return true;
  return allowMailto ? /^(?:https?:\/\/|mailto:)/i.test(href) : /^https?:\/\//i.test(href);
}

/** Splits `---` front matter from the body. */
export function splitFrontMatter(text: string): { data: unknown; body: string } | null {
  // The closing fence must be followed by a line break or the end of the file, so a malformed
  // fence like "---oops" does not close the front matter and leak its remainder into the body.
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)([\s\S]*)$/);
  if (!match) return null;
  return { data: parseYaml(match[1]), body: match[3] };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const markdown = new Marked({
  gfm: true,
  renderer: {
    // Guides are text, not markup: raw HTML is shown as text, never passed through.
    html({ text }: Tokens.HTML | Tokens.Tag) {
      return escapeHtml(text);
    },
    link(token: Tokens.Link) {
      if (!isSafeUrl(token.href, true)) return this.parser.parseInline(token.tokens);
      return false;
    },
    image(token: Tokens.Image) {
      if (!isSafeUrl(token.href, false)) return escapeHtml(token.text);
      return false;
    },
  },
});

/** Renders guide markdown to HTML. Tables get a wrapper that scrolls on narrow screens. */
export function renderMarkdown(source: string): string {
  const html = markdown.parse(source, { async: false });
  return html
    .replace(/<table>/g, '<div class="rc-table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>');
}

/** Every link target in the markdown, in order (inline links only; guides use no references). */
export function markdownLinks(source: string): string[] {
  const links: string[] = [];
  markdown.walkTokens(markdown.lexer(source), (token) => {
    if (token.type === 'link') links.push((token as Tokens.Link).href);
  });
  return links;
}

/**
 * A problem for each link or image that renderMarkdown would drop as unsafe, so the build fails
 * and names it rather than publishing the text without its link.
 */
function urlProblems(source: string): string[] {
  const problems: string[] = [];
  markdown.walkTokens(markdown.lexer(source), (token) => {
    if (token.type !== 'link' && token.type !== 'image') return;
    const { href } = token as Tokens.Link | Tokens.Image;
    const isLink = token.type === 'link';
    if (isSafeUrl(href, isLink)) return;
    problems.push(`${token.type} "${href}" must be a /path, a #section or an http(s) URL${isLink ? ', or a mailto: address' : ''}`);
  });
  return problems;
}

function plainText(source: string): string {
  let result = '';
  let pendingSpace = false;
  function append(tokens: Token[]) {
    for (const token of tokens) {
      if ('tokens' in token && token.tokens) {
        append(token.tokens);
        continue;
      }
      const code = token.type === 'codespan';
      const text: string = token.type === 'br' ? ' ' : 'text' in token ? token.text : token.raw;
      const value = code ? text : text.replace(/\s+/g, ' ').trim();
      if (value) {
        if (result && (pendingSpace || (!code && /^\s/.test(text)))) result += ' ';
        result += value;
      }
      pendingSpace = !code && /\s$/.test(text);
    }
  }
  append(markdown.Lexer.lexInline(source));
  return result;
}

/** User-perceived character count: graphemes where available, code points otherwise. */
function characterCount(text: string): number {
  if (typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text)).length;
  }
  return Array.from(text).length;
}

/**
 * `HowTo` steps: each `## Step N: name` heading, with the text under it (paragraphs, quotes and
 * lists, up to the next heading) as the step's text, so the data says no more than the page.
 */
export function howToSteps(body: string): HowToStep[] {
  const steps: HowToStep[] = [];
  const tokens = markdown.lexer(body);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type !== 'heading' || (token as Tokens.Heading).depth !== 2) continue;
    const heading = (token as Tokens.Heading).text.match(/^Step \d+:\s*(.+)$/);
    if (!heading) continue;
    const parts: string[] = [];
    for (const next of tokens.slice(i + 1)) {
      if (next.type === 'heading') break;
      if (next.type === 'paragraph' || next.type === 'blockquote') {
        parts.push(next.raw.replace(/^\s*>\s?/gm, ''));
      } else if (next.type === 'list') {
        parts.push((next as Tokens.List).items.map((item) => item.text).join('; ') + '.');
      }
    }
    if (parts.length === 0) continue;
    const name = plainText(heading[1]);
    steps.push({ name: name.charAt(0).toUpperCase() + name.slice(1), text: plainText(parts.join(' ')) });
  }
  return steps;
}

/**
 * Parses and checks one guide file. `app` and `fileSlug` come from where the file sits, so the
 * front matter cannot claim a different route. Throws GuideError listing every problem.
 */
export function parseGuide(text: string, app: GuideApp, fileSlug: string, file = `${app}/${fileSlug}.md`): Guide {
  let split: { data: unknown; body: string } | null;
  try {
    split = splitFrontMatter(text);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new GuideError(file, [`invalid front matter YAML: ${reason}`]);
  }
  if (!split) throw new GuideError(file, ['no front matter between --- lines']);
  const data = (
    split.data && typeof split.data === 'object' && !Array.isArray(split.data) ? split.data : {}
  ) as Record<string, unknown>;
  const problems: string[] = [];

  for (const field of ['title', 'description', 'slug', 'route', 'app', 'primaryKeyword', 'campaign', 'status', 'updated']) {
    if (!isString(data[field])) problems.push(`front matter needs ${field}`);
  }
  if (!Array.isArray(data.secondaryKeywords) || !data.secondaryKeywords.every(isString)) {
    problems.push('front matter needs secondaryKeywords (a list of strings)');
  }

  const slug = asString(data.slug);
  if (isString(data.slug) && slug !== fileSlug) problems.push(`slug "${slug}" does not match the file name "${fileSlug}"`);
  if (!SLUG.test(fileSlug)) problems.push(`file name "${fileSlug}" is not a lower-case slug`);
  if (isString(data.app) && data.app !== app) problems.push(`app "${data.app}" does not match the folder "${app}"`);
  const route = `/${app}/guides/${fileSlug}`;
  if (isString(data.route) && data.route !== route) problems.push(`route must be ${route}`);

  const status = data.status;
  if (isString(status) && status !== 'draft' && status !== 'published') problems.push('status must be draft or published');

  const updated = asString(data.updated);
  if (isString(data.updated) && !isRealDate(updated)) problems.push('updated must be a YYYY-MM-DD date');

  const campaign = asString(data.campaign);
  if (isString(data.campaign) && (campaign.length > MAX_CAMPAIGN || !CAMPAIGN.test(campaign))) {
    problems.push(`campaign "${campaign}" must be 1 to 30 letters, digits, ".", "_", "~" or "-"`);
  }

  const description = asString(data.description);
  const descriptionLength = characterCount(description);
  if (descriptionLength > MAX_DESCRIPTION) problems.push(`description is ${descriptionLength} characters; keep it to ${MAX_DESCRIPTION}`);

  const sources: GuideSource[] = [];
  if (!Array.isArray(data.sources)) {
    problems.push('front matter needs sources (a list, empty only with a source-note)');
  } else {
    if (data.sources.length === 0 && !isString(data['source-note'])) problems.push('an empty sources list needs a source-note');
    data.sources.forEach((entry, index) => {
      const source = (entry && typeof entry === 'object' && !Array.isArray(entry) ? entry : {}) as Record<string, unknown>;
      const checked = asString(source.checked);
      if (!isString(source.title)) problems.push(`source ${index + 1} needs a title`);
      if (!isString(source.url) || !isHttpsSourceUrl(source.url)) problems.push(`source ${index + 1} needs an https url`);
      if (!isRealDate(checked)) problems.push(`source ${index + 1} needs a checked date (YYYY-MM-DD)`);
      sources.push({ title: asString(source.title), url: asString(source.url), checked });
    });
  }

  if (data.howTo !== undefined && typeof data.howTo !== 'boolean') problems.push('howTo must be true or false');
  if (data.review !== undefined && !isString(data.review)) problems.push('review must be text');

  // The page renders the title as the h1, so the body's own h1 must match and is dropped.
  const lines = split.body.replace(/\r\n/g, '\n').replace(/^\s*\n/, '').split('\n');
  const title = asString(data.title);
  if (lines[0] !== `# ${title}`) problems.push('the body must open with "# " and the exact title');
  if (lines.slice(1).some((line) => /^# /.test(line))) problems.push('the body may have only one "# " heading');
  const body = lines.slice(1).join('\n').trim() + '\n';
  problems.push(...urlProblems(body));

  const howTo = data.howTo === true;
  if (howTo && howToSteps(body).length < 2) problems.push('howTo needs at least two "## Step N:" headings, each followed by text');

  if (problems.length > 0) throw new GuideError(file, problems);

  return {
    app,
    slug,
    route,
    title,
    description,
    primaryKeyword: String(data.primaryKeyword),
    secondaryKeywords: (data.secondaryKeywords as string[]).map(String),
    campaign,
    status: status as GuideStatus,
    updated,
    sources,
    howTo,
    review: isString(data.review) ? data.review : null,
    body,
    html: renderMarkdown(body),
  };
}

function guidesDir(app: GuideApp, root: string): string {
  return path.join(root, 'content', app, 'guides');
}

/** Every guide for an app, drafts included, newest `updated` first, then by title. */
export function loadGuides(app: GuideApp, root: string = process.cwd()): Guide[] {
  const dir = guidesDir(app, root);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => parseGuide(readFileSync(path.join(dir, name), 'utf8'), app, name.slice(0, -3), path.join('content', app, 'guides', name)))
    .sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title));
}

/** The guides that reach the site. */
export function publishedGuides(app: GuideApp, root: string = process.cwd()): Guide[] {
  return loadGuides(app, root).filter((guide) => guide.status === 'published');
}

export function publishedGuide(app: GuideApp, slug: string, root: string = process.cwd()): Guide | null {
  return publishedGuides(app, root).find((guide) => guide.slug === slug) ?? null;
}

/** The App Store campaign link for a guide, or null while the app has no App Store id. */
export function appStoreUrl(app: GuideApp, campaign: string, providerToken: string = APP_STORE_PROVIDER_TOKEN): string | null {
  const id = APPS[app].appStoreId;
  if (!id) return null;
  const params = new URLSearchParams();
  if (providerToken) params.set('pt', providerToken);
  params.set('ct', campaign);
  params.set('mt', '8');
  return `https://apps.apple.com/app/apple-store/id${id}?${params.toString()}`;
}

/**
 * The waitlist link for a guide, or null when the app has no waitlist. The guide's campaign
 * token goes in `ref` so the waitlist site can tell which guide sent the visitor, if it reads it.
 */
export function waitlistUrl(app: GuideApp, campaign: string): string | null {
  const base = APPS[app].waitlistUrl;
  if (!base) return null;
  const url = new URL(base);
  url.searchParams.set('ref', campaign);
  return url.toString();
}

/**
 * schema.org data for a guide page: always an Article and a BreadcrumbList (studio, app, the
 * app's guides, this guide), plus a HowTo for step-by-step guides.
 */
export function guideJsonLd(guide: Guide): Record<string, unknown> {
  const url = `${SITE}${guide.route}`;
  const studio = { '@type': 'Organization', name: 'Frazzled Productions', url: SITE };
  const app = APPS[guide.app];
  const crumbs: [string, string][] = [
    ['Frazzled Productions', SITE],
    [app.name, `${SITE}${app.path}`],
    [`${app.name} guides`, `${SITE}${app.path}/guides`],
    [guide.title, url],
  ];
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      dateModified: guide.updated,
      inLanguage: 'en-GB',
      url,
      mainEntityOfPage: url,
      author: studio,
      publisher: studio,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })),
    },
  ];
  if (guide.howTo) {
    graph.push({
      '@type': 'HowTo',
      name: guide.title,
      description: guide.description,
      url,
      step: howToSteps(guide.body).map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.name,
        text: step.text,
      })),
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** "12 December 2026" from "2026-12-12", the same on every machine. */
export function formatGuideDate(isoDate: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );
}
