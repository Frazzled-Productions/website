// What the website's error reports may contain, where they may go and what the Sentry SDK may do
// (website #144). Shared by instrumentation.ts (server) and instrumentation-client.ts (browser) so the
// two cannot drift. Kept free of Next and SDK runtime imports so the tests can run it under plain Node.
import type { ErrorEvent, ExhaustiveDataCollection } from '@sentry/nextjs';

/** `https://<key>@<org>.ingest.de.sentry.io/<project>`: Sentry's EU region and nothing else. */
const EU_DSN = /^https:\/\/[0-9a-f]{32}@o\d+\.ingest\.de\.sentry\.io\/\d+$/;

/** The address if it is a Sentry EU one, else undefined, which leaves Sentry off. */
export function sentryDsn(raw: string | undefined): string | undefined {
  const dsn = raw?.trim();
  return dsn && EU_DSN.test(dsn) ? dsn : undefined;
}

const EMAIL = /[\w.%+-]{1,64}@[\w-]{1,63}(?:\.[\w-]{1,63})+/g;
const IPV4 = /\b\d{1,3}(?:\.\d{1,3}){3}\b/g;
/** Two or more colons, so a time such as 12:34 is left alone. */
const IPV6 = /(?<![\w:])(?=[\da-f]*:[\da-f]*:)[\da-f:]{3,39}(?![\w:])/gi;
const URL_LOGIN = /([a-z][a-z\d+.-]{0,20}:\/\/)[^\s/@]{1,200}@/gi;
const URL_QUERY = /([a-z][a-z\d+.-]{0,20}:\/\/[^\s?#"'<>)]*)[?#][^\s"'<>)]*/gi;
const PATH_QUERY = /[?#][^\s"'<>)=]*=[^\s"'<>)]*/g;

/** Free text with emails, IP addresses, URL logins and query strings taken out. */
function cleanText(text: string | undefined): string | undefined {
  return text
    ?.replace(URL_LOGIN, '$1')
    .replace(URL_QUERY, '$1')
    .replace(PATH_QUERY, '')
    .replace(EMAIL, '[email]')
    .replace(IPV4, '[ip]')
    .replace(IPV6, '[ip]');
}

/** A URL, path or file name, cut at its query string or fragment. */
function cleanUrl(url: unknown): string | undefined {
  return typeof url === 'string' ? cleanText(url.split(/[?#]/)[0]) : undefined;
}

/** The object without its undefined entries. */
function defined<T extends object>(object: T): T {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined)) as T;
}

type ExceptionValue = NonNullable<NonNullable<ErrorEvent['exception']>['values']>[number];

function cleanException({ type, value, mechanism, stacktrace }: ExceptionValue): ExceptionValue {
  return defined({
    type: cleanText(type),
    value: cleanText(value),
    mechanism:
      mechanism &&
      defined({
        type: mechanism.type,
        handled: mechanism.handled,
        synthetic: mechanism.synthetic,
        exception_id: mechanism.exception_id,
        parent_id: mechanism.parent_id,
      }),
    stacktrace: stacktrace && {
      frames: stacktrace.frames?.map((frame) =>
        defined({
          filename: cleanUrl(frame.filename),
          abs_path: cleanUrl(frame.abs_path),
          function: frame.function,
          module: frame.module,
          lineno: frame.lineno,
          colno: frame.colno,
          in_app: frame.in_app,
        }),
      ),
    },
  });
}

function cleanContexts(contexts: ErrorEvent['contexts']): ErrorEvent['contexts'] {
  const { nextjs, trace } = contexts ?? {};
  const kept = defined({
    nextjs:
      nextjs &&
      defined({
        request_path: cleanUrl(nextjs.request_path),
        router_kind: nextjs.router_kind,
        router_path: nextjs.router_path,
        route_type: nextjs.route_type,
      }),
    trace: trace && defined({ trace_id: trace.trace_id, span_id: trace.span_id }),
  });
  return Object.keys(kept).length > 0 ? (kept as ErrorEvent['contexts']) : undefined;
}

/**
 * The `beforeSend` hook. Builds a new event from the fields listed here, so cookies, headers, IP
 * addresses, user objects, request bodies, breadcrumbs, tags and anything a later SDK adds are left out
 * by default. The text that is kept has emails, IP addresses and query strings removed.
 */
export function sentryPrivacy(event: ErrorEvent): ErrorEvent {
  return {
    type: undefined,
    ...defined({
      event_id: event.event_id,
      timestamp: event.timestamp,
      platform: event.platform,
      level: event.level,
      environment: event.environment,
      release: event.release,
      sdk: event.sdk,
      message: cleanText(event.message),
      transaction: cleanText(event.transaction),
      request:
        event.request && defined({ url: cleanUrl(event.request.url), method: event.request.method }),
      contexts: cleanContexts(event.contexts),
      exception: event.exception && { values: event.exception.values?.map(cleanException) },
      debug_meta: event.debug_meta && {
        images: event.debug_meta.images?.map((image) =>
          'code_file' in image ? { ...image, code_file: cleanUrl(image.code_file) ?? '' } : image,
        ),
      },
    }),
  } as ErrorEvent;
}

/**
 * Every category of personal data the SDK can collect, off. Version 11 has no `sendDefaultPii` option:
 * these settings replace `sendDefaultPii: false`, and `userInfo: false` also tells Sentry not to work out
 * an IP address from the connection. `ExhaustiveDataCollection` fails the type check when an SDK update
 * adds a category.
 */
const DATA_COLLECTION: ExhaustiveDataCollection = {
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
};

/** The `Sentry.init` options shared by the browser and the server. Off without a Sentry EU address. */
export function sentryOptions(rawDsn: string | undefined) {
  const dsn = sentryDsn(rawDsn);
  return {
    dsn,
    enabled: dsn !== undefined,
    // Errors only, so the free plan's 5,000 a month go on faults.
    tracesSampleRate: 0,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
    maxBreadcrumbs: 0,
    sendClientReports: false,
    dataCollection: DATA_COLLECTION,
    beforeSend: sentryPrivacy,
  };
}

/** The SDK's default integrations that catch or tidy errors. */
const ERROR_INTEGRATIONS = new Set([
  'EventFilters',
  'FunctionToString',
  'LinkedErrors',
  'Dedupe',
  // Browser
  'BrowserApiErrors',
  'GlobalHandlers',
  'HttpContext',
  'NextjsClientStackFrameNormalization',
  // Server
  'OnUncaughtException',
  'OnUnhandledRejection',
  'DistDirRewriteFrames',
]);

/** Leaves out the integrations that send visits, traces, recordings or anything else but errors. */
export function errorOnly<T extends { name: string }>(defaults: T[]): T[] {
  return defaults.filter(({ name }) => ERROR_INTEGRATIONS.has(name));
}
