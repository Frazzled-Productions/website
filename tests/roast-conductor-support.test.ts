// The Roast Conductor support page must match iCloud sync, live since 1.0.1 (28 November 2026):
// menus, Your dishes and Your kitchen sync between devices on one iCloud account, and stay on the
// device without iCloud (roast-conductor openspec/specs/icloud-sync). The test runner cannot import
// .tsx, so this reads the source. Issue: website #108.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../app/roast-conductor/support/page.tsx', import.meta.url), 'utf8');
// JSX wraps lines; compare on single spaces.
const text = source.replace(/\s+/g, ' ');

test('no longer says menus are not synced between devices (#108)', () => {
  assert.doesNotMatch(text, /not synced/);
  assert.doesNotMatch(text, /removes your menus for good/);
});

test('iPad answer: menus, dishes and kitchen settings sync through the same iCloud account', () => {
  assert.match(text, /Your menus, your own dishes and your kitchen settings sync between your iPhone and iPad through your own iCloud when both are signed in to the same iCloud account/);
});

test('missing menus answer: iCloud first, and what happens without it', () => {
  assert.match(text, /when it is signed in to iCloud, in your own iCloud/);
  assert.match(text, /Without iCloud they stay on the device you made them on/);
  assert.match(text, /signed in to iCloud, then email us before deleting the app/);
});

test('missing menus answer covers plans under Shared with you (#79)', () => {
  const section = text.split('<h3>My menus have disappeared. What do I do?</h3>')[1]?.split('<h2>')[0] ?? '';
  assert.match(section, /Shared with you/);
  assert.match(section, /stops sharing or deletes the menu/);
  assert.match(section, /sign out of iCloud/);
  assert.match(section, /copy you saved to your own menus stays/);
});

test('oven types answer distinguishes UK gas mark from US-edition convection and conventional (#79)', () => {
  const section = text.split('<h3>Can I change a time or temperature?</h3>')[1]?.split('<h3>')[0] ?? '';
  assert.doesNotMatch(section, /\(fan, conventional or gas\)/);
  assert.match(section, /UK edition/);
  assert.match(section, /gas mark/);
  assert.match(section, /US edition/);
  assert.match(section, /convection or conventional/i);
});

test('data answer avoids absolute single-reason claim and covers RevenueCat, PostHog and Sentry (#79)', () => {
  const section =
    text.split('<h3>Does Roast Conductor need an account or collect my data?</h3>')[1]?.split('<h3>')[0] ?? '';
  assert.doesNotMatch(section, /for one reason/i);
  assert.doesNotMatch(section, /only data/i);
  assert.match(section, /RevenueCat/);
  assert.match(section, /PostHog/);
  assert.match(section, /Sentry/);
});
