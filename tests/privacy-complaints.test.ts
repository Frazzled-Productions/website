// Every privacy page must offer a complaints route to us before the ICO (the approved
// sentence from #46, for the Data (Use and Access) Act 2025 complaints duty). Issue #65.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const PAGES = [
  'app/privacy/page.tsx',
  'app/roast-conductor/privacy/page.tsx',
  'app/loop-year/privacy/page.tsx',
];

for (const path of PAGES) {
  test(`${path} gives the complaints route to privacy@ before the ICO`, () => {
    const text = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replace(/\s+/g, ' ');
    assert.match(text, /privacy@frazzledproductions\.com/);
    assert.match(text, /acknowledge your complaint within 30 days/);
    assert.match(text, /ico\.org\.uk/);
    assert.ok(
      text.indexOf('acknowledge your complaint') < text.indexOf('Information Commissioner'),
      'the route to us comes before the ICO',
    );
  });
}
