// The sitemap (app/sitemap.ts) must list exactly the page routes under app/.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sitemap, { SITEMAP_PATHS } from '../app/sitemap.ts';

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
