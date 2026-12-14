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
