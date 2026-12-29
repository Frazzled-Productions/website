// The wiring: next.config.ts, the two instrumentation files, and a real server-side report read just
// before it would be sent (website #144). Nothing here reaches the network.

import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import * as Sentry from '@sentry/nextjs';

const DSN = `https://${'a'.repeat(32)}@o123.ingest.de.sentry.io/456`;
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const before = process.env.NEXT_PUBLIC_SENTRY_DSN;
after(() => {
  if (before === undefined) delete process.env.NEXT_PUBLIC_SENTRY_DSN;
  else process.env.NEXT_PUBLIC_SENTRY_DSN = before;
});

/** next.config.ts, read afresh with the given address set. */
async function loadConfig(dsn: string | undefined, tag: string) {
  if (dsn === undefined) delete process.env.NEXT_PUBLIC_SENTRY_DSN;
  else process.env.NEXT_PUBLIC_SENTRY_DSN = dsn;
  return import(`../next.config.ts?${tag}`);
}

test('the build is untouched by Sentry unless an EU address is set', async () => {
  const unsetMod = await loadConfig(undefined, 'unset');
  assert.strictEqual(unsetMod.default, unsetMod.nextConfig);
  assert.equal(unsetMod.default.env?._sentryTunnelRoute, undefined);

  const usMod = await loadConfig(DSN.replace('.de.', '.us.'), 'us');
  assert.strictEqual(usMod.default, usMod.nextConfig);
  assert.equal(usMod.default.env?._sentryTunnelRoute, undefined);
});

test('with an EU address the build is wrapped, tunnelled and drops its source maps', async () => {
  const { default: config, sentryBuildOptions } = await loadConfig(DSN, 'eu');
  assert.equal(config.env?._sentryTunnelRoute, '/monitoring');
  assert.equal(sentryBuildOptions.tunnelRoute, '/monitoring');
  assert.deepEqual(sentryBuildOptions.sourcemaps, { deleteSourcemapsAfterUpload: true });
  assert.equal(sentryBuildOptions.org, process.env.SENTRY_ORG);
  assert.equal(sentryBuildOptions.project, process.env.SENTRY_PROJECT);
  assert.equal(sentryBuildOptions.telemetry, false);
});

test('the browser starts Sentry with the shared options and the error-only integrations', () => {
  const source = read('instrumentation-client.ts');
  assert.match(source, /\.\.\.sentryOptions\(process\.env\.NEXT_PUBLIC_SENTRY_DSN\)/);
  assert.match(source, /integrations: errorOnly/);
  assert.equal(source.match(/Sentry\.init\(/g)?.length, 1);
});

test('a real server report carries nothing about the visitor, and only errors are sent', async () => {
  process.env.NEXT_PUBLIC_SENTRY_DSN = DSN;
  // What the wrapped build injects into the server for `tunnelRoute`.
  (globalThis as { _sentryTunnelRoute?: string })._sentryTunnelRoute = '/monitoring';
  const { register, onRequestError } = await import('../instrumentation.ts');
  await register();
  const client = Sentry.getClient();
  assert.ok(client);
  const sent: unknown[] = [];
  const transport = client.getTransport();
  assert.ok(transport);
  transport.send = async (envelope) => {
    sent.push(envelope);
    return {};
  };
  Sentry.setUser({ id: 'LEAK-user', email: 'leak@example.com' });
  await onRequestError(
    new Error('broke for leak@example.com'),
    {
      path: '/api/event?token=LEAK-query',
      method: 'POST',
      headers: { cookie: 'LEAK-cookie', authorization: 'LEAK-auth', 'cf-connecting-ip': '203.0.113.9' },
    },
    {
      routerKind: 'App Router',
      routePath: '/api/event',
      routeType: 'route',
    },
  );
  Sentry.startSpan({ name: 'a trace' }, () => {});
  await client.flush(2000);
  const wire = JSON.stringify(sent);
  assert.equal(sent.length, 1, wire);
  assert.match(wire, /broke for \[email\]/);
  assert.match(wire, /"router_path":"\/api\/event"/);
  assert.doesNotMatch(wire, /LEAK|leak@|203\.0\.113/);
});

test("the SDK's own tunnel, which passes on IP addresses, leaves /monitoring to our route", async () => {
  const realFetch = globalThis.fetch;
  const intercepted: unknown[] = [];
  const server = createServer((_request, response) => response.writeHead(204).end());
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  globalThis.fetch = async (...args) => {
    intercepted.push(args);
    return new Response(null, { status: 200 });
  };
  try {
    const response = await realFetch(`http://127.0.0.1:${port}/monitoring`, {
      method: 'POST',
      body: `${JSON.stringify({ dsn: DSN })}\n{"type":"event"}\n{}`,
    });
    assert.equal(response.status, 204);
    assert.equal(intercepted.length, 0);
  } finally {
    globalThis.fetch = realFetch;
    server.closeAllConnections();
    server.close();
  }
});
