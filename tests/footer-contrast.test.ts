// The company footer (registered name, number and office, plus the home page's Privacy link) must
// be readable: WCAG AA asks for 4.5:1 at this size (text-xs). It was about 1.7:1 (website #69).
// The test runner cannot import .tsx, so this reads the colours from the source.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

function luminance(hex: string): number {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255);
  const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test('the contrast formula matches WCAG (white on black is 21:1)', () => {
  assert.equal(Math.round(contrast('#ffffff', '#000000') * 10) / 10, 21);
});

test('the company footer is at least 4.5:1 on the page background (#69)', () => {
  const background = /--bg:\s*(#[0-9a-fA-F]{6})/.exec(read('../app/globals.css'))?.[1];
  const colour = /color:\s*"(#[0-9a-fA-F]{6})"/.exec(read('../app/components/CompanyDisclosure.tsx'))?.[1];
  assert.ok(background, 'globals.css sets --bg as a six-digit hex colour');
  assert.ok(colour, 'CompanyDisclosure sets its text colour as a six-digit hex colour');
  assert.ok(contrast(colour, background) >= 4.5, `${colour} on ${background} is ${contrast(colour, background).toFixed(2)}:1`);
});

test('dark mode disclosure meets 4.5:1 on studio and product backgrounds', () => {
  const css = read('../app/globals.css');
  const dark = css.split('@media (prefers-color-scheme: dark) {')[1]?.split('\n}')[0];
  assert.ok(dark);
  assert.match(dark, /footer \.disclosure\s*\{\s*color: var\(--text-muted\) !important/);
  assert.match(read('../app/components/CompanyDisclosure.tsx'), /className="[^"]*\bdisclosure\b/);

  const studio = /:root\s*\{([^}]+)\}/.exec(css)?.[1];
  assert.ok(studio);
  for (const theme of [studio, ...Array.from(css.matchAll(/\[data-app="[^"]+"\] \{([^}]+)\}/g), m => m[1])]) {
    const background = theme === studio
      ? /--bg: (#[\da-f]{6})/i.exec(dark)?.[1]
      : /--bg: light-dark\([^,]+, (#[\da-f]{6})\)/i.exec(theme)?.[1];
    const colour = /--text-muted: light-dark\([^,]+, (#[\da-f]{6})\)/i.exec(theme)?.[1];
    assert.ok(background && colour);
    assert.ok(contrast(colour, background) >= 4.5, colour + ' on ' + background);
  }
});
