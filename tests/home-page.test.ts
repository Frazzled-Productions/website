// The home page's product copy must match the stores and the product pages (website #72, #117).
// The test runner cannot import .tsx, so this reads the source.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
// JSX wraps lines; compare on single spaces.
const text = source.replace(/\s+/g, ' ');

test('the Roast Conductor card says iPhone and iPad, as its own page does (#72)', () => {
  assert.match(text, /An iPhone and iPad app that plans a Sunday roast/);
  assert.doesNotMatch(text, /An iPhone app that plans/);
});

test('the About sentence names what ships where (#117)', () => {
  assert.match(text, /Currently shipping Roast Conductor on iPhone and iPad, and Poké Memory on the web\./);
});
