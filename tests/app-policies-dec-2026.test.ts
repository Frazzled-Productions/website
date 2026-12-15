// Fraser's rulings of 14 Dec 2026 on the app policies: Roast Conductor's menus sync through the
// user's own iCloud (no "stored only on your iPhone or iPad"), Apple Ads attribution through
// RevenueCat is named in both app policies, and Roast Conductor's terms carry the cooking-times
// clause (website #114). The test runner cannot import .tsx, so this reads the sources.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) =>
  readFileSync(new URL(`../app/${path}`, import.meta.url), 'utf8').replace(/\s+/g, ' ');
const rcPrivacy = read('roast-conductor/privacy/page.tsx');
const rcSupport = read('roast-conductor/support/page.tsx');
const rcTerms = read('roast-conductor/terms/page.tsx');
const lyPrivacy = read('loop-year/privacy/page.tsx');

test('Roast Conductor pages no longer say menus are stored only on the device', () => {
  for (const text of [rcPrivacy, rcSupport]) {
    assert.doesNotMatch(text, /stored only on your iPhone or iPad/);
    assert.match(text, /if iCloud is on, sync(s)? through your own iCloud account/);
    assert.match(text, /Frazzled Productions never sees/);
  }
});

test('Roast Conductor privacy explains iCloud sync and what deleting the app leaves', () => {
  assert.match(rcPrivacy, /<h2>iCloud sync<\/h2>/);
  assert.match(rcPrivacy, /menus, Your dishes and Your kitchen settings in your own iCloud account/);
  assert.match(rcPrivacy, /What iCloud sync keeps in your iCloud account stays there/);
});

test('both app policies name Apple Ads attribution through RevenueCat, not used for tracking', () => {
  for (const text of [rcPrivacy, lyPrivacy]) {
    assert.match(text, /passes Apple&apos;s attribution token to RevenueCat/);
    assert.match(text, /\(Apple Ads attribution\)/);
    assert.match(text, /never used to track you across other companies&apos; apps or websites/);
    assert.doesNotMatch(text, /advertising tools/);
    assert.doesNotMatch(text, /is not used for advertising/);
  }
});

test('Roast Conductor terms say times are estimates, to check food, and limit liability (#114)', () => {
  assert.match(rcTerms, /The times Roast Conductor gives are planning estimates\./);
  assert.match(rcTerms, /always check that food is cooked, using the checks the app shows/);
  assert.match(rcTerms, /As far as the law allows, Frazzled Productions Ltd is not liable for food that is undercooked\./);
  assert.match(rcTerms, /Licensed Application End User License Agreement/);
});
