// When a visitor's system asks for reduced motion, the home page's looping effects hold still
// (website #68; WCAG 2.2.2 and 2.3.3). The test runner cannot import .tsx, so this reads the
// sources; the PR checks the result in a browser with reduced motion emulated.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8').replace(/\s+/g, ' ');

test('the CSS stops the flicker, gradient shift, card pulse and cursor pulse', () => {
  const css = read('../app/globals.css');
  const block = /@media \(prefers-reduced-motion: reduce\) \{(.*?\})\s*\}/.exec(css)?.[1] ?? '';
  for (const selector of ['.neon-flicker', '.gradient-text', '.project-card', '.animate-pulse']) {
    assert.ok(block.includes(selector), `${selector} is in the reduced-motion block`);
  }
  assert.match(block, /animation: none;/);
});

test('the tagline shows whole, with no typing or cursor', () => {
  const source = read('../app/components/Typewriter.tsx');
  assert.match(source, /const reduceMotion = useReducedMotion\(\);/);
  assert.match(source, /if \(reduceMotion\) return;/);
  assert.match(source, /\{reduceMotion \? text : displayed\}/);
  assert.match(source, /!done && !reduceMotion &&/);
});

test('the grid draws one still frame and no light cycle', () => {
  const source = read('../app/components/HorizonGrid.tsx');
  assert.match(source, /const reduceMotion = window\.matchMedia\(REDUCED_MOTION_QUERY\)\.matches;/);
  assert.match(source, /if \(hasMouse && !reduceMotion\) scheduleCycle\(3000\);/);
  assert.match(source, /if \(!reduceMotion\) animId = requestAnimationFrame\(draw\);/);
});

test('the hook asks the system and assumes no preference on the server', () => {
  const source = read('../app/lib/reduced-motion.ts');
  assert.match(source, /'\(prefers-reduced-motion: reduce\)'/);
  assert.match(source, /useSyncExternalStore\( subscribe, \(\) => window\.matchMedia\(REDUCED_MOTION_QUERY\)\.matches, \(\) => false, \)/);
});
