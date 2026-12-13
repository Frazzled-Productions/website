// Every footer must carry the full statutory disclosure from one component
// (app/components/CompanyDisclosure.tsx). The test runner cannot import .tsx, so this
// reads the sources: the component must hold the text, and each footer must render it
// rather than a hard-coded copy.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const COMPONENT = 'app/components/CompanyDisclosure.tsx';
const FOOTERS = [
  'app/page.tsx',
  'app/privacy/page.tsx',
  'app/roast-conductor/layout.tsx',
  'app/loop-year/layout.tsx',
];

test('the disclosure component names England and Wales, the number and the office', () => {
  const source = read(COMPONENT);
  assert.match(source, /Frazzled Productions Ltd/);
  assert.match(source, /registered in England and Wales/);
  assert.match(source, /17258540/);
  assert.match(source, /71-75 Shelton Street, Covent Garden,\s+London, WC2H 9JQ/);
});

for (const path of FOOTERS) {
  test(`${path} renders the shared disclosure, not a copy`, () => {
    const source = read(path);
    assert.match(source, /<CompanyDisclosure[\s/>]/);
    assert.doesNotMatch(source, /Company No\./);
    assert.doesNotMatch(source, /FRAZZLED PRODUCTIONS LTD/);
  });
}
