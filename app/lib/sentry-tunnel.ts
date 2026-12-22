// POST /monitoring: passes the browser's error reports to Sentry EU through our own address
// (website #144). The SDK has a tunnel of its own, but it forwards the visitor's IP address and browser
// headers to Sentry and needs a Node server, which a Cloudflare Worker is not. This one forwards the
// report and nothing else, only to the project in our own address. Tests: tests/sentry-tunnel.test.ts.
import { sentryDsn } from './sentry-privacy.ts';

const MAX_BODY_BYTES = 200_000;
/** What the browser SDK needs from Sentry's answer to slow down when told to. */
const RATE_LIMIT_HEADERS = ['retry-after', 'x-sentry-rate-limits'];

function reply(status: number, headers: Record<string, string> = {}): Response {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

/** The address named in the envelope's first line, or null when the body is not an envelope. */
function envelopeDsn(body: Uint8Array): unknown {
  try {
    const end = body.indexOf(10);
    return JSON.parse(new TextDecoder().decode(end < 0 ? body : body.subarray(0, end))).dsn ?? '';
  } catch {
    return null;
  }
}

/**
 * Answers with Sentry's status and rate limits, or 404 with no Sentry EU address set, 403 for another
 * site or project, 413 over the size limit, 400 for anything but an envelope, 502 if Sentry is down.
 */
export async function handleTunnel(
  request: Request,
  rawDsn: string | undefined,
  fetcher: typeof fetch = fetch,
): Promise<Response> {
  const dsn = sentryDsn(rawDsn);
  if (!dsn) return reply(404);
  if (request.headers.get('origin') !== new URL(request.url).origin) return reply(403);
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return reply(413);
  const body = new Uint8Array(await request.arrayBuffer());
  if (body.byteLength > MAX_BODY_BYTES) return reply(413);
  const claimed = envelopeDsn(body);
  if (claimed === null) return reply(400);
  if (claimed !== dsn) return reply(403);

  const { username, host, pathname } = new URL(dsn);
  try {
    const answer = await fetcher(
      `https://${host}/api${pathname}/envelope/?sentry_key=${username}&sentry_version=7`,
      { method: 'POST', headers: { 'Content-Type': 'application/x-sentry-envelope' }, body },
    );
    const limits = RATE_LIMIT_HEADERS.flatMap((name) => {
      const value = answer.headers.get(name);
      return value ? [[name, value]] : [];
    });
    return reply(answer.status, Object.fromEntries(limits));
  } catch {
    return reply(502);
  }
}
