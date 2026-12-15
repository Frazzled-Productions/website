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

test('the About sentence names what ships where (#117, #119)', () => {
  assert.match(text, /Currently shipping Roast Conductor on iPhone and iPad\./);
});

// --- Fan projects (#119, Fraser 14 Dec 2026) -------------------------------------------------

const fan = readFileSync(new URL('../app/fan-projects/page.tsx', import.meta.url), 'utf8').replace(/\s+/g, ' ');

test('the home page carries no Poké Memory card or Pokémon name, and links the fan projects page (#119)', () => {
  assert.doesNotMatch(text, /pokememory|Poké|Pokémon/i);
  assert.match(text, /<Link href="\/fan-projects"/);
});

test('the fan projects page has the Poké Memory card and nothing from Ko-fi (#119)', () => {
  assert.match(fan, /href="https:\/\/pokememory\.com" event="pokememory_click"/);
  assert.match(fan, /> Poké Memory </);
  assert.doesNotMatch(fan, /SupportButton|kofi|ko-fi|KOFI_URL/i);
});

// --- The Koinori card (#113) ---------------------------------------------------------------------

const koinori = (() => {
  const start = text.indexOf('href="https://koinori.com/');
  return start < 0 ? '' : text.slice(start, text.indexOf('</a>', start));
})();

test('the Koinori card links to the waitlist on koinori.com, badged Waitlist (#113)', () => {
  assert.match(text, /href="https:\/\/koinori\.com\/\?ref=studio-home" target="_blank" rel="noopener noreferrer"/);
  assert.match(koinori, /> Koinori </);
  assert.match(koinori, /> Waitlist </);
  assert.match(koinori, /Not out yet: join the waitlist\./);
});

test('the Koinori card names no price, launch date, vendor or Japanese text (#113)', () => {
  assert.ok(koinori.length > 0, 'the card is on the page');
  assert.doesNotMatch(koinori, /[£$€¥]|\bfree\b|\d{4}|launch|January|February|March|spring|OpenRouter|OpenAI|Anthropic|Gemini/i);
  assert.doesNotMatch(koinori, /[぀-ヿ㐀-鿿]/, 'no kana or kanji');
});
