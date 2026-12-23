// Both app policies must say what a crash report holds, where it goes and that the analytics setting
// does not turn it off; the website notice must cover its own error reports (website #144, loop-year
// #299). The apps' side: roast-conductor #416, loop-year #294.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path: string) =>
  readFileSync(new URL(`../app/${path}`, import.meta.url), 'utf8').replace(/\s+/g, ' ');

for (const [app, path] of [
  ['Roast Conductor', 'roast-conductor/privacy/page.tsx'],
  ['Loop Year', 'loop-year/privacy/page.tsx'],
]) {
  const text = read(path);
  const section = text.split('<h2>Crash reports (Sentry EU)</h2>')[1]?.split('<h2>')[0] ?? '';

  test(`${app}: says crash reports are anonymous and go to Sentry in the EU`, () => {
    assert.match(section, /anonymous crash report/);
    assert.match(section, /de\.sentry\.io/);
    assert.match(section, /stored in the EU \(Germany\)/);
  });

  test(`${app}: says what a report holds and leaves out`, () => {
    assert.match(section, /app and iOS versions/);
    assert.match(section, /device model/);
    assert.match(section, /no name, email address, IP address/);
  });

  test(`${app}: limits the purpose and rules out identity and tracking`, () => {
    assert.match(section, /only to find and fix crashes and keep the app stable/);
    assert.match(section, /not linked to who you are/);
    assert.match(section, /never used for adverts or to track you/);
  });

  test(`${app}: does not suggest the analytics switch stops crash reports`, () => {
    assert.match(section, /separate from Anonymous Analytics/);
  });

  test(`${app}: dates and explains the change, and mentions it in the summary`, () => {
    assert.match(text, /Last updated and effective 22 December 2026/);
    assert.match(text, /On 22 December 2026 we added crash reports/);
    const summary = text.split('In short:')[1]?.split('</p>')[0] ?? '';
    assert.match(summary, /anonymous crash report/);
  });
}

test('the website notice covers its own error reports', () => {
  const notice = read('privacy/page.tsx');
  const section = notice.split('<h2>Error reports</h2>')[1]?.split('<h2>')[0] ?? '';
  assert.match(section, /Sentry/);
  assert.match(section, /stored in the EU \(Germany\)/);
  assert.match(section, /no IP address, cookies/);
  assert.match(notice, /Effective 22 December 2026/);
});
