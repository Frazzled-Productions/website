import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('the home page is static and reduced motion disables transitions', () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const css = read('../app/globals.css');
  assert.doesNotMatch(css, /@keyframes/);
  assert.doesNotMatch(read('../app/page.tsx'), /animate-|requestAnimationFrame/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\*[^{}]*\{[^}]*transition: none/);
});
