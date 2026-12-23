// Guardrails for the website's error reports (website #144): what may leave (sentryPrivacy), where it
// may go (sentryDsn) and what the SDK may do (sentryOptions, errorOnly).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ErrorEvent } from '@sentry/nextjs';
import { errorOnly, sentryDsn, sentryOptions, sentryPrivacy } from '../app/lib/sentry-privacy.ts';

const KEY = 'a'.repeat(32);
const DSN = `https://${KEY}@o123.ingest.de.sentry.io/456`;

/** Every place the SDK or a stray call could put something personal, each with its own marker. */
function loadedEvent(): ErrorEvent {
  return {
    type: undefined,
    event_id: 'e1',
    level: 'error',
    platform: 'javascript',
    environment: 'production',
    release: 'abc123',
    server_name: 'LEAK-server',
    message: 'Could not mail jo.bloggs+x@example.co.uk from 203.0.113.9 or 2001:db8::ff00:42:8329',
    transaction: 'GET /privacy?token=LEAK-transaction',
    user: { id: 'LEAK-user', email: 'LEAK-user@example.com', ip_address: '203.0.113.9' },
    request: {
      url: 'https://frazzledproductions.com/privacy?token=LEAK-url#LEAK-fragment',
      method: 'GET',
      query_string: 'token=LEAK-query',
      cookies: { session: 'LEAK-cookie' },
      headers: { Authorization: 'Bearer LEAK-auth', Cookie: 'LEAK-cookie', 'X-Forwarded-For': '203.0.113.9' },
      data: 'LEAK-body',
      env: { REMOTE_ADDR: '203.0.113.9' },
    },
    breadcrumbs: [{ category: 'fetch', data: { url: '/a?LEAK-crumb=1' } }],
    extra: { note: 'LEAK-extra' },
    tags: { who: 'LEAK-tag' },
    contexts: {
      nextjs: { request_path: '/privacy?LEAK-path', router_path: '/privacy', other: 'LEAK-context' },
      trace: { trace_id: 't1', span_id: 's1', data: { ip: 'LEAK-trace' } },
      device: { name: 'LEAK-device' },
    },
    exception: {
      values: [
        {
          type: 'TypeError',
          value: 'fetch https://jo:LEAK-pass@example.com/a?token=LEAK-value failed for jo@example.com at 203.0.113.9',
          mechanism: { type: 'onerror', handled: false, data: { target: 'LEAK-mechanism' } },
          stacktrace: {
            frames: [
              {
                filename: 'app:///_next/static/chunks/a.js?dpl=LEAK-frame',
                abs_path: 'https://frazzledproductions.com/a.js?x=LEAK-abs',
                function: 'render',
                lineno: 3,
                colno: 9,
                in_app: true,
                vars: { password: 'LEAK-vars' },
              },
            ],
          },
        },
      ],
    },
    debug_meta: { images: [{ type: 'sourcemap', code_file: 'app:///_next/a.js?LEAK-image=1', debug_id: 'd1' }] },
  } as unknown as ErrorEvent;
}

test('no cookie, auth header, IP address, email, user or query string survives', () => {
  const sent = JSON.stringify(sentryPrivacy(loadedEvent()));
  assert.doesNotMatch(sent, /LEAK/);
  assert.doesNotMatch(sent, /@example/);
  assert.doesNotMatch(sent, /203\.0\.113\.9|2001:db8/);
});

test('what is needed to fix the fault stays', () => {
  const sent = sentryPrivacy(loadedEvent());
  assert.ok(sent);
  assert.equal(sent.event_id, 'e1');
  assert.equal(sent.release, 'abc123');
  assert.equal(sent.message, 'Could not mail [email] from [ip] or [ip]');
  assert.deepEqual(sent.request, { url: 'https://frazzledproductions.com/privacy', method: 'GET' });
  assert.deepEqual(sent.contexts, {
    nextjs: { request_path: '/privacy', router_path: '/privacy' },
    trace: { trace_id: 't1', span_id: 's1' },
  });
  const error = sent.exception?.values?.[0];
  assert.equal(error?.type, 'TypeError');
  assert.equal(error?.value, 'fetch https://example.com/a failed for [email] at [ip]');
  assert.deepEqual(error?.mechanism, { type: 'onerror', handled: false });
  assert.deepEqual(error?.stacktrace?.frames, [
    {
      filename: 'app:///_next/static/chunks/a.js',
      abs_path: 'https://frazzledproductions.com/a.js',
      function: 'render',
      lineno: 3,
      colno: 9,
      in_app: true,
    },
  ]);
  assert.deepEqual(sent.debug_meta, {
    images: [{ type: 'sourcemap', code_file: 'app:///_next/a.js', debug_id: 'd1' }],
  });
});

test('a field nobody has thought of is dropped, not passed on', () => {
  const event = { ...loadedEvent(), a_future_field: 'LEAK' } as ErrorEvent;
  assert.equal('a_future_field' in (sentryPrivacy(event) ?? {}), false);
});

test('the scrubber is pure and copes with a bare event', () => {
  const event = loadedEvent();
  sentryPrivacy(event);
  assert.deepEqual(event, loadedEvent());
  const bare = { type: undefined, message: 'boom', secret: 1 } as unknown as ErrorEvent;
  assert.deepEqual(sentryPrivacy(bare), { type: undefined, message: 'boom' });
});

test('ordinary error text and package paths are left readable', () => {
  const message = 'Minified React error #418; is this right? at 12:34 in node_modules/@sentry/core v1.2.3';
  assert.equal(sentryPrivacy({ type: undefined, message })?.message, message);
});

test('only a Sentry EU address is accepted', () => {
  assert.equal(sentryDsn(DSN), DSN);
  assert.equal(sentryDsn(` ${DSN} `), DSN);
  for (const bad of [
    undefined,
    '',
    'not a url',
    `https://${KEY}@o123.ingest.sentry.io/456`,
    `https://${KEY}@o123.ingest.us.sentry.io/456`,
    `https://${KEY}@o123.ingest.de.sentry.io.evil.example/456`,
    `https://${KEY}@evil.example/o123.ingest.de.sentry.io/456`,
    `https://${KEY}@ingest.de.sentry.io/456`,
    `http://${KEY}@o123.ingest.de.sentry.io/456`,
    `https://${KEY}:secret@o123.ingest.de.sentry.io/456`,
    `https://${KEY}@o123.ingest.de.sentry.io:8443/456`,
    `https://${KEY}@o123.ingest.de.sentry.io/456?x=1`,
    `https://${KEY}@o123.ingest.de.sentry.io/`,
    'https://o123.ingest.de.sentry.io/456',
  ]) {
    assert.equal(sentryDsn(bad), undefined, String(bad));
  }
});

test('the SDK is off without a valid address', () => {
  assert.equal(sentryOptions(undefined).enabled, false);
  assert.equal(sentryOptions(`https://${KEY}@o1.ingest.us.sentry.io/1`).enabled, false);
  assert.equal(sentryOptions(`https://${KEY}@o1.ingest.us.sentry.io/1`).dsn, undefined);
  assert.equal(sentryOptions(DSN).enabled, true);
});

test('errors only: no tracing, no replay, no breadcrumbs, no client reports', () => {
  const options = sentryOptions(DSN);
  assert.equal(options.tracesSampleRate, 0);
  assert.equal(options.replaysSessionSampleRate, 0);
  assert.equal(options.replaysOnErrorSampleRate, 0);
  assert.equal(options.maxBreadcrumbs, 0);
  assert.equal(options.sendClientReports, false);
  assert.equal(options.beforeSend, sentryPrivacy);
});

test('every personal-data category is off (v11 replaces sendDefaultPii: false with these)', () => {
  assert.deepEqual(sentryOptions(DSN).dataCollection, {
    userInfo: false,
    cookies: false,
    httpHeaders: { request: false, response: false },
    httpBodies: [],
    urlQueryParams: false,
    graphQL: { document: false, variables: false },
    genAI: { inputs: false, outputs: false },
    mcp: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    stackFrameVariables: false,
    frameContextLines: 0,
  });
});

test('integrations that send anything but errors are left out', () => {
  const names = (list: string[]) => errorOnly(list.map((name) => ({ name }))).map(({ name }) => name);
  assert.deepEqual(names(['GlobalHandlers', 'LinkedErrors', 'Dedupe', 'HttpContext']), [
    'GlobalHandlers',
    'LinkedErrors',
    'Dedupe',
    'HttpContext',
  ]);
  assert.deepEqual(
    names(['BrowserSession', 'BrowserTracing', 'Replay', 'Breadcrumbs', 'RequestData', 'SomethingNew']),
    [],
  );
});
