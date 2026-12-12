// The sitemap (app/sitemap.ts) must list exactly the page routes under app/.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sitemap, { SITEMAP_PATHS, guideEntries } from '../app/sitemap.ts';

const appDir = fileURLToPath(new URL('../app', import.meta.url));

function pageRoutes(dir: string, prefix = ''): string[] {
  const routes: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name === 'api' || entry.name.startsWith('_')) continue;
      // Guide routes come from content/ at build, not from page files: see the guide tests.
      if (entry.name === 'guides') continue;
      // Route groups like (marketing) add no path segment.
      const segment = entry.name.startsWith('(') ? '' : `/${entry.name}`;
      routes.push(...pageRoutes(path.join(dir, entry.name), prefix + segment));
    } else if (entry.name === 'page.tsx') {
      routes.push(prefix || '/');
    }
  }
  return routes;
}

test('the sitemap lists every page route in app/, and nothing else', () => {
  assert.deepEqual([...SITEMAP_PATHS].sort(), pageRoutes(appDir).sort());
});

test('sitemap URLs are absolute on the live domain', () => {
  for (const { url } of sitemap()) {
    assert.match(url, /^https:\/\/frazzledproductions\.com(\/|$)/);
  }
});

function guideFile(slug: string, status: string, updated: string): string {
  return [
    '---',
    `title: "Guide ${slug}"`,
    'description: "A guide."',
    `slug: ${slug}`,
    `route: /roast-conductor/guides/${slug}`,
    'app: roast-conductor',
    'primaryKeyword: guide',
    'secondaryKeywords: []',
    `campaign: guide-${slug}`,
    `status: ${status}`,
    `updated: ${updated}`,
    'sources: []',
    'source-note: "Test."',
    '---',
    '',
    `# Guide ${slug}`,
    '',
    '## Body',
    '',
    'Text.',
    '',
  ].join('\n');
}

test('published guides and their index are in the sitemap with lastModified; drafts are not', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'sitemap-'));
  const dir = path.join(root, 'content', 'roast-conductor', 'guides');
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'old.md'), guideFile('old', 'published', '2026-11-01'));
  writeFileSync(path.join(dir, 'new.md'), guideFile('new', 'published', '2026-12-01'));
  writeFileSync(path.join(dir, 'draft.md'), guideFile('draft', 'draft', '2026-12-10'));
  assert.deepEqual(guideEntries(root), [
    { url: 'https://frazzledproductions.com/roast-conductor/guides', lastModified: '2026-12-01' },
    { url: 'https://frazzledproductions.com/roast-conductor/guides/new', lastModified: '2026-12-01' },
    { url: 'https://frazzledproductions.com/roast-conductor/guides/old', lastModified: '2026-11-01' },
  ]);
});

test('with nothing published there are no guide entries', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'sitemap-'));
  assert.deepEqual(guideEntries(root), []);
});
