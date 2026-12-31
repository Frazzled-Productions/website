// The Loop Year privacy policy must match what the app sends and what its published App Store
// privacy label declares (Purchase History, User ID and Device ID, all linked, no tracking;
// loop-year #218, manifest loop-year #247). The test runner cannot import .tsx, so this reads
// the source. Issues: website #77, loop-year #91 and #92.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderTsxModule } from './render-tsx.ts';

const source = readFileSync(new URL('../app/loop-year/privacy/page.tsx', import.meta.url), 'utf8');
// JSX wraps lines; compare on single spaces.
const text = source.replace(/\s+/g, ' ');
const lyRendered = renderTsxModule(
  fileURLToPath(new URL('../app/loop-year/privacy/page.tsx', import.meta.url)),
).html.replace(/\s+/g, ' ');
const rcRendered = renderTsxModule(
  fileURLToPath(new URL('../app/roast-conductor/privacy/page.tsx', import.meta.url)),
).html.replace(/\s+/g, ' ');

test('says RevenueCat is contacted on every launch, buyer or not (loop-year #91)', () => {
  assert.match(text, /contacts RevenueCat each time it opens, whether or not you buy anything/);
});

test('names the device identifier RevenueCat receives (website #77)', () => {
  assert.match(text, /the identifier iOS gives the app on your device/);
});

test('says the RevenueCat data is linked, under a random ID, as the label does', () => {
  assert.match(text, /random app user ID/);
  assert.match(text, /linked to your copy of the app/);
  assert.doesNotMatch(lyRendered, /anonymous app user ID/i);
  assert.doesNotMatch(lyRendered, /under an anonymous ID/i);
  assert.doesNotMatch(lyRendered, /not linked to your identity/);
  assert.doesNotMatch(lyRendered, /record is anonymous/);
  assert.doesNotMatch(lyRendered, /no analytics tools/i);
  assert.match(lyRendered, /RevenueCat(?:&#x27;|')s random App User ID/);
  assert.match(lyRendered, /your blanket settings/);
  assert.doesNotMatch(lyRendered, /only data/i);
});

test('Roast Conductor privacy policy also never calls RevenueCat App User ID anonymous or uses "only data" (#79)', () => {
  assert.doesNotMatch(rcRendered, /anonymous app user ID/i);
  assert.match(rcRendered, /RevenueCat(?:&#x27;|')s random App User ID/);
  assert.match(rcRendered, /Your kitchen settings/);
  assert.doesNotMatch(rcRendered, /only data/i);
});

test('names Meteostat and Cloudflare and what a weather request carries (loop-year #92)', () => {
  assert.match(text, /data\.meteostat\.net/);
  assert.match(text, /Cloudflare/);
  assert.match(text, /the app&apos;s name/);
});

test('the support page uses the app\'s support address, credits Meteostat under CC BY 4.0 and warns about backups (#79)', () => {
  const support = readFileSync(new URL('../app/loop-year/support/page.tsx', import.meta.url), 'utf8').replace(/\s+/g, ' ');
  assert.match(support, /support@frazzledproductions\.com/);
  assert.doesNotMatch(support, /hello@frazzledproductions\.com/);
  assert.match(support, /dev\.meteostat\.net\/providers/);
  assert.match(support, /creativecommons\.org\/licenses\/by\/4\.0/);
  const storage =
    support.split('<h3>Do I need an account? Where are my blankets kept?</h3>')[1]?.split('<h3>')[0] ?? '';
  assert.match(storage, /iCloud or computer backup/);
  assert.match(storage, /Deleting the app deletes them\./);
});
