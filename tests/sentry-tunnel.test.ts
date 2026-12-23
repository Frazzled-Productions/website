// POST /monitoring passes the browser's error reports to Sentry EU without the visitor's IP address,
// cookies or browser headers (website #144). The logic is app/lib/sentry-tunnel.ts.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleTunnel } from '../app/lib/sentry-tunnel.ts';

const SITE = 'https://frazzledproductions.com';
const KEY = 'a'.repeat(32);
const DSN = `https://${KEY}@o123.ingest.de.sentry.io/456`;
const envelope = (dsn: unknown = DSN) => `${JSON.stringify({ event_id: 'e1', dsn })}\n{"type":"event"}\n{}`;

function post(body: string, headers: Record<string, string> = {}): Request {
  return new Request(`${SITE}/monitoring`, { method: 'POST', body, headers: { Origin: SITE, ...headers } });
}

/** Records what would go to Sentry instead of sending it. */
function recorder(answer: () => Response = () => new Response('{"id":"e1"}', { status: 200 })) {
  const sent: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    sent.push({ url, init });
    return answer();
  }) as unknown as typeof fetch;
  return { sent, fetcher };
}

test('a report goes to the EU project with no header from the visitor', async () => {
  const { sent, fetcher } = recorder();
  const response = await handleTunnel(
    post(envelope(), {
      Cookie: 'a=b',
      Authorization: 'Bearer x',
      'CF-Connecting-IP': '203.0.113.9',
      'X-Forwarded-For': '203.0.113.9',
      'User-Agent': 'Browser',
    }),
    DSN,
    fetcher,
  );
  assert.equal(response.status, 200);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, `https://o123.ingest.de.sentry.io/api/456/envelope/?sentry_key=${KEY}&sentry_version=7`);
  assert.deepEqual(sent[0].init.headers, { 'Content-Type': 'application/x-sentry-envelope' });
  assert.equal(new TextDecoder().decode(sent[0].init.body as Uint8Array), envelope());
});

test('without a valid EU address the route does not exist and sends nothing', async () => {
  for (const dsn of [undefined, `https://${KEY}@o1.ingest.us.sentry.io/1`]) {
    const { sent, fetcher } = recorder();
    assert.equal((await handleTunnel(post(envelope(dsn)), dsn, fetcher)).status, 404);
    assert.equal(sent.length, 0);
  }
});

test('it is not a relay for other projects, sites or oversized bodies', async () => {
  const cases: [string, Request, number][] = [
    ['another project', post(envelope(DSN.replace('/456', '/789'))), 403],
    ['no address', post(envelope(null)), 403],
    ['another site', post(envelope(), { Origin: 'https://evil.example' }), 403],
    ['not an envelope', post('hello'), 400],
    ['a null header', post('null\n'), 400],
    ['too big', post(`${envelope()}${'x'.repeat(200_000)}`), 413],
  ];
  for (const [name, request, status] of cases) {
    const { sent, fetcher } = recorder();
    assert.equal((await handleTunnel(request, DSN, fetcher)).status, status, name);
    assert.equal(sent.length, 0, name);
  }
});

test("Sentry's rate limits reach the browser, and nothing else of its answer does", async () => {
  const { fetcher } = recorder(
    () =>
      new Response('secret', {
        status: 429,
        headers: { 'Retry-After': '60', 'X-Sentry-Rate-Limits': '60:error', 'Set-Cookie': 'a=b' },
      }),
  );
  const response = await handleTunnel(post(envelope()), DSN, fetcher);
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('retry-after'), '60');
  assert.equal(response.headers.get('x-sentry-rate-limits'), '60:error');
  assert.equal(response.headers.get('set-cookie'), null);
  assert.equal(await response.text(), '');
});

test('an unreachable Sentry answers 502', async () => {
  const fetcher = (async () => {
    throw new Error('offline');
  }) as unknown as typeof fetch;
  assert.equal((await handleTunnel(post(envelope()), DSN, fetcher)).status, 502);
});
