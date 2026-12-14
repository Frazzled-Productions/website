// The hero tagline must be in the server-rendered HTML (website #70) and the typing must stop its
// timers on unmount and start again for a new text (#71). The test runner cannot import .tsx, so
// this reads the source; the PR checks the served HTML of a real build.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../app/components/Typewriter.tsx', import.meta.url), 'utf8');
const text = source.replace(/\s+/g, ' ');

test('the whole tagline is rendered for screen readers, crawlers and no-JavaScript visitors (#70)', () => {
  assert.match(text, /<span className="sr-only">\{text\}<\/span>/);
  assert.match(text, /<noscript>\{text\}<\/noscript>/);
});

test('only the animated copy is hidden from assistive technology (#70)', () => {
  assert.match(text, /<span aria-hidden="true"> \{reduceMotion \? text : displayed\}/);
});

test('the effect clears both the delay and the interval when it ends (#71)', () => {
  assert.match(text, /return \(\) => \{ clearTimeout\(delay\); clearInterval\(timer\); \};/);
  // A cleanup returned from inside the setTimeout callback is ignored by React.
  assert.doesNotMatch(text, /setTimeout\(\(\) => \{[^}]*return \(\) =>/);
});

test('a new text starts typing again from empty (#71)', () => {
  assert.match(text, /<Typing key=\{text\} text=\{text\} \/>/);
});
