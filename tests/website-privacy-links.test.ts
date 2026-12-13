// Cloudflare Web Analytics runs on every route (app/layout.tsx), so every page must reach the
// website privacy notice in one click: the app footers and both app policies' "This website"
// sections link to /privacy. Issue #66.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/\s+/g, ' ');

for (const path of ['app/page.tsx', 'app/roast-conductor/layout.tsx', 'app/loop-year/layout.tsx']) {
  test(`${path} footer links to /privacy`, () => {
    const footer = read(path).split('<footer')[1] ?? '';
    assert.match(footer, /href="\/privacy"/);
  });
}

for (const path of ['app/roast-conductor/privacy/page.tsx', 'app/loop-year/privacy/page.tsx']) {
  test(`${path} "This website" section links to /privacy and mentions click totals`, () => {
    const section = read(path).split('<h2>This website</h2>')[1] ?? '';
    assert.match(section, /href="\/privacy"/);
    assert.match(section, /clicks/);
  });
}
