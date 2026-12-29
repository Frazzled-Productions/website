// Regression & contract tests for the flagship studio showcase overhaul:
// Koinori 1.0.0 Kyoto Craft assets and pages, all App Store Connect legal/support/terms links,
// zero dead internal links across app/, security headers (next.config.ts + public/_headers),
// OpenGraph metadata and WCAG AA contrast across light and dark themes.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTENT_SECURITY_POLICY, SECURITY_HEADERS, nextConfig } from '../next.config.ts';
import { SITEMAP_PATHS } from '../app/sitemap.ts';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const read = (rel: string) => readFileSync(path.join(repoRoot, rel), 'utf8');

function walkFiles(dir: string, predicate: (rel: string) => boolean): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(path.join(repoRoot, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(rel, predicate));
    } else if (predicate(rel)) {
      results.push(rel);
    }
  }
  return results.sort();
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((offset) => {
    const srgb = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const [hi, lo] = [relativeLuminance(hexA), relativeLuminance(hexB)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
}

test('all three apps have complete privacy, support and terms pages with canonical and OpenGraph metadata', () => {
  const requiredAppLegalRoutes = [
    '/roast-conductor/privacy',
    '/roast-conductor/support',
    '/roast-conductor/terms',
    '/loop-year/privacy',
    '/loop-year/support',
    '/loop-year/terms',
    '/koinori/privacy',
    '/koinori/support',
    '/koinori/terms',
  ];

  const sitemapSet = new Set<string>(SITEMAP_PATHS);
  for (const route of requiredAppLegalRoutes) {
    const file = path.posix.join('app', route.slice(1), 'page.tsx');
    assert.ok(existsSync(path.join(repoRoot, file)), `missing page ${file}`);
    assert.ok(sitemapSet.has(route), `${route} must be in SITEMAP_PATHS`);

    const source = read(file);
    assert.match(source, /canonical:\s*["'][^"']+["']/, `${file} must declare a canonical URL`);
    assert.match(source, /openGraph:\s*\{/, `${file} must declare OpenGraph metadata`);
    assert.doesNotMatch(source, /\u2014/, `${file} must not contain em dashes`);
  }
});

test('Koinori legal, support and layout pages meet UK GDPR, company disclosure and EULA requirements', () => {
  const layout = read('app/koinori/layout.tsx').replace(/\s+/g, ' ');
  assert.match(layout, /<CompanyDisclosure/);
  assert.match(layout, /href="\/privacy"/);
  assert.match(layout, /href="\/koinori\/support"/);
  assert.match(layout, /href="\/koinori\/privacy"/);
  assert.match(layout, /href="\/koinori\/terms"/);

  const privacy = read('app/koinori/privacy/page.tsx').replace(/\s+/g, ' ');
  assert.match(privacy, /privacy@frazzledproductions\.com/);
  assert.match(privacy, /acknowledge your complaint within 30 days/);
  assert.match(privacy, /ico\.org\.uk/);
  assert.ok(
    privacy.indexOf('acknowledge your complaint') < privacy.indexOf('Information Commissioner'),
    'Koinori privacy policy must offer privacy@ complaints route before ICO',
  );
  const thisWebsite = privacy.split('<h2>This website</h2>')[1] ?? '';
  assert.match(thisWebsite, /href="\/privacy"/);
  assert.match(thisWebsite, /clicks/);

  const terms = read('app/koinori/terms/page.tsx').replace(/\s+/g, ' ');
  assert.match(terms, /https:\/\/www\.apple\.com\/legal\/internet-services\/itunes\/dev\/stdeula\//);
  assert.match(terms, /17258540/);
  assert.match(terms, /reportaproblem\.apple\.com/);

  const support = read('app/koinori/support/page.tsx').replace(/\s+/g, ' ');
  assert.match(support, /hello@koinori\.com/);
  assert.match(support, /href="\/koinori\/privacy"/);
  assert.match(support, /href="\/koinori\/terms"/);

  // Tutor consent claims must be scoped to tutor traffic (not unqualified "nothing leaves your device"),
  // and proxy disclosures must match koinori-web/src/app/privacy/page.tsx (usage counts + temporary hashed network address).
  for (const [label, doc] of [['privacy', privacy], ['support', support]] as const) {
    assert.doesNotMatch(doc, /\bnothing leaves your device\b/i, `Koinori ${label} must scope consent claims to tutor traffic`);
    assert.match(doc, /one-way hashed form of the network address|one-way hashed network address/i, `Koinori ${label} must disclose temporary hashed network address`);
    assert.match(doc, /how much text|text-volume counts/i, `Koinori ${label} must disclose text-volume counts`);
    assert.match(doc, /ran out of allowance|allowance-limit records/i, `Koinori ${label} must disclose allowance-limit records`);
  }
});

test('home page small accent and muted links avoid opacity dimming on hover that drops WCAG AA contrast', () => {
  const home = read('app/page.tsx');
  assert.doesNotMatch(
    home,
    /Download on the App Store[\s\S]{0,120}hover:opacity-|hover:opacity-[\s\S]{0,120}Download on the App Store/,
    'App Store download links must not use hover:opacity-* dimming',
  );
  assert.doesNotMatch(
    home,
    /Explore Koinori 1\.0\.0[\s\S]{0,120}hover:opacity-|hover:opacity-[\s\S]{0,120}Explore Koinori 1\.0\.0/,
    'Explore Koinori link must not use hover:opacity-* dimming',
  );
});

test('Koinori 1.0.0 Kyoto Craft assets exist, are optimized and are wired into both home and Koinori pages', () => {
  const webpAssets = [
    'public/images/koinori/kiln-seal-icon.webp',
    'public/images/koinori/screenshot-today.webp',
    'public/images/koinori/screenshot-review.webp',
    'public/images/koinori/screenshot-pond.webp',
  ];
  const ogAssets = [
    'public/images/og-studio.png',
    'public/images/koinori/og-koinori.png',
  ];

  for (const rel of webpAssets) {
    const abs = path.join(repoRoot, rel);
    assert.ok(existsSync(abs), `missing asset ${rel}`);
    const bytes = statSync(abs).size;
    assert.ok(bytes > 2_000 && bytes < 100_000, `${rel} should be optimized under 100 KB (got ${bytes} bytes)`);
  }

  for (const rel of ogAssets) {
    const abs = path.join(repoRoot, rel);
    assert.ok(existsSync(abs), `missing OG asset ${rel}`);
    const bytes = statSync(abs).size;
    assert.ok(bytes > 10_000 && bytes < 300_000, `${rel} should be optimized under 300 KB (got ${bytes} bytes)`);
  }

  const home = read('app/page.tsx');
  const koinoriPage = read('app/koinori/page.tsx');
  for (const imagePath of [
    '/images/koinori/kiln-seal-icon.webp',
    '/images/koinori/screenshot-today.webp',
    '/images/koinori/screenshot-review.webp',
    '/images/koinori/screenshot-pond.webp',
  ]) {
    assert.ok(home.includes(imagePath), `app/page.tsx must showcase ${imagePath}`);
    assert.ok(koinoriPage.includes(imagePath), `app/koinori/page.tsx must showcase ${imagePath}`);
  }
});

test('every internal href across app/ pages and layouts resolves to an existing route or static asset', () => {
  const validRoutes = new Set<string>([
    ...SITEMAP_PATHS,
    '/roast-conductor/guides',
    '/loop-year/guides',
    '/koinori/guides',
  ]);

  const files = walkFiles('app', (rel) => /\.(tsx|ts)$/.test(rel) && !rel.startsWith('app/api/') && !rel.startsWith('app/monitoring/'));
  const broken: string[] = [];

  for (const rel of files) {
    const source = read(rel);
    for (const match of source.matchAll(/href=["'](\/[^"'#?]*)["']/g)) {
      const target = match[1];
      if (validRoutes.has(target)) continue;
      if (target.startsWith('/images/') && existsSync(path.join(repoRoot, 'public', target.slice(1)))) continue;
      broken.push(`${rel} -> ${target}`);
    }
  }

  assert.deepEqual(broken, [], `dead internal links found:\n${broken.join('\n')}`);
});

test('security headers and CSP are configured consistently in next.config.ts and public/_headers', async () => {
  assert.equal(nextConfig.poweredByHeader, false);
  assert.equal(nextConfig.images?.unoptimized, true);
  assert.equal(typeof nextConfig.headers, 'function');

  const rules = await nextConfig.headers!();
  const globalRule = rules.find((rule) => rule.source === '/:path*');
  assert.ok(globalRule, 'next.config.ts must define global /:path* headers');

  const headerMap = new Map(globalRule.headers.map((h) => [h.key, h.value]));
  assert.equal(headerMap.get('X-Frame-Options'), 'DENY');
  assert.equal(headerMap.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(headerMap.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
  assert.match(headerMap.get('Strict-Transport-Security') ?? '', /max-age=63072000/);
  assert.match(headerMap.get('Permissions-Policy') ?? '', /camera=\(\)/);
  assert.match(CONTENT_SECURITY_POLICY, /frame-ancestors 'none'/);
  assert.match(CONTENT_SECURITY_POLICY, /object-src 'none'/);
  assert.match(CONTENT_SECURITY_POLICY, /frame-src https:\/\/ko-fi\.com/);
  assert.match(CONTENT_SECURITY_POLICY, /https:\/\/static\.cloudflareinsights\.com/);

  const cfHeaders = read('public/_headers');
  for (const header of SECURITY_HEADERS) {
    assert.ok(
      cfHeaders.includes(`${header.key}: ${header.value}`),
      `public/_headers is missing or out of sync for ${header.key}`,
    );
  }
});

test('Koinori Kyoto Craft palette meets WCAG AA >= 4.5:1 across light and dark modes', () => {
  const css = read('app/globals.css');
  const koinoriBlock = /\[data-app="koinori"\] \{([^}]+)\}/.exec(css)?.[1];
  assert.ok(koinoriBlock, 'expected [data-app="koinori"] theme block in app/globals.css');

  const pair = (name: string): [string, string] => {
    const match = new RegExp(`--${name}:\\s*light-dark\\((#[0-9a-fA-F]{6}),\\s*(#[0-9a-fA-F]{6})\\)`).exec(koinoriBlock);
    assert.ok(match, `missing light-dark hex pair for --${name}`);
    return [match[1], match[2]];
  };

  const [bgLight, bgDark] = pair('bg');
  const [cardLight, cardDark] = pair('card');
  const [textLight, textDark] = pair('text');
  const [mutedLight, mutedDark] = pair('text-muted');
  const [accentLight, accentDark] = pair('accent');
  const [koiLight, koiDark] = pair('koi');
  const [onKoiLight, onKoiDark] = pair('on-koi');

  const checks: [string, string, string][] = [
    ['light text on bg', textLight, bgLight],
    ['light muted on bg', mutedLight, bgLight],
    ['light muted on card', mutedLight, cardLight],
    ['light accent on bg', accentLight, bgLight],
    ['light accent on card', accentLight, cardLight],
    ['light CTA on-koi on koi', onKoiLight, koiLight],
    ['dark text on bg', textDark, bgDark],
    ['dark muted on bg', mutedDark, bgDark],
    ['dark muted on card', mutedDark, cardDark],
    ['dark accent on bg', accentDark, bgDark],
    ['dark accent on card', accentDark, cardDark],
    ['dark CTA on-koi on koi', onKoiDark, koiDark],
  ];

  for (const [label, fg, bg] of checks) {
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 4.5, `${label} (${fg} on ${bg}) is ${ratio.toFixed(2)}:1, below WCAG AA 4.5:1`);
  }
});
