// Zero-PII, cookieless affiliate click tracking to PostHog EU.
//
// Sends a single anonymous `affiliate_link_clicked` event to `${host}/capture/`
// via `fetch(..., { method: "POST", keepalive: true, credentials: "omit" })`
// when a visitor clicks a retailer link on /roast-conductor/kit or /loop-year/supplies.
// No cookies, no credentials, no localStorage, no visitor ID, no IP capture,
// no raw referrer URLs or un-allowlisted query values, and never blocks navigation.

export const DEFAULT_POSTHOG_HOST = "https://eu.i.posthog.com";
export const AFFILIATE_CLICK_EVENT = "affiliate_link_clicked";

const KNOWN_APP_SOURCES = new Set<string>([
  "loop_year_app",
  "roast_conductor_app",
  "koinori_app",
]);

type TrafficSource = "in_app" | "search" | "social" | "internal" | "direct" | "referral";

export type TrafficClassification = {
  traffic_source: TrafficSource;
  app_source?: string;
};

export type AffiliateClickPayload = {
  app: "roast-conductor" | "loop-year";
  hub: "/roast-conductor/kit" | "/loop-year/supplies";
  item_id: string;
  item_name: string;
  category: string;
  price_tier: "Budget" | "Mid-Range" | "Splurge" | "Bundle";
  retailer: string;
  paid: boolean;
  region?: "uk" | "us";
  traffic_source?: TrafficSource;
  app_source?: string;
};

export type PostHogCaptureBody = {
  api_key: string;
  event: typeof AFFILIATE_CLICK_EVENT;
  distinct_id: "anonymous";
  properties: Omit<AffiliateClickPayload, "traffic_source" | "app_source"> & {
    $process_person_profile: false;
    $ip: null;
    traffic_source: TrafficSource;
    app_source?: string;
  };
};

type PostHogConfig = {
  apiKey?: string;
  host?: string;
};

type FetchFn = (input: string, init?: RequestInit) => Promise<unknown>;

type ClickTransport = {
  fetch?: FetchFn;
  search?: string;
  referrer?: string;
};

const GOOGLE_HOST = /^(?:[a-z0-9-]+\.)*google\.(?:co\.|com\.)?[a-z]{2,}$/;
const YAHOO_HOST = /^(?:[a-z0-9-]+\.)*yahoo\.(?:co\.|com\.)?[a-z]{2,}$/;

const INTERNAL_DOMAINS = ["frazzledproductions.com", "koinori.com"] as const;
const SEARCH_DOMAINS = ["bing.com", "duckduckgo.com", "ecosia.org", "kagi.com"] as const;
const SOCIAL_DOMAINS = [
  "reddit.com",
  "redd.it",
  "t.co",
  "x.com",
  "twitter.com",
  "instagram.com",
  "threads.net",
  "threads.com",
  "bsky.app",
  "bsky.social",
  "facebook.com",
  "fb.com",
  "tiktok.com",
] as const;

function matchesDomain(host: string, domain: string): boolean {
  return host === domain || host.endsWith("." + domain);
}

/**
 * Derives a zero-PII traffic source bucket from query params (`utm_source` / `from`)
 * and `document.referrer` hostname without ever forwarding raw URLs or unknown query values.
 */
export function classifyTrafficSource(search = "", referrer = ""): TrafficClassification {
  const params = new URLSearchParams(search);
  const rawSource = (params.get("utm_source") ?? params.get("from") ?? "").trim().toLowerCase();
  if (KNOWN_APP_SOURCES.has(rawSource)) {
    return { traffic_source: "in_app", app_source: rawSource };
  }
  if (rawSource === "app") {
    return { traffic_source: "in_app" };
  }

  const trimmedRef = referrer.trim();
  if (!trimmedRef) return { traffic_source: "direct" };

  let host: string;
  try {
    host = new URL(trimmedRef).hostname.toLowerCase();
  } catch {
    return { traffic_source: "direct" };
  }
  if (!host) return { traffic_source: "direct" };

  if (INTERNAL_DOMAINS.some((domain) => matchesDomain(host, domain))) {
    return { traffic_source: "internal" };
  }
  if (
    GOOGLE_HOST.test(host) ||
    YAHOO_HOST.test(host) ||
    SEARCH_DOMAINS.some((domain) => matchesDomain(host, domain))
  ) {
    return { traffic_source: "search" };
  }
  if (SOCIAL_DOMAINS.some((domain) => matchesDomain(host, domain))) {
    return { traffic_source: "social" };
  }
  return { traffic_source: "referral" };
}

/** Validates and normalises the PostHog capture host, defaulting to PostHog EU. */
export function resolvePostHogHost(rawHost?: string): string | null {
  const candidate = rawHost?.trim() || DEFAULT_POSTHOG_HOST;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return null;
  }
}

/** Builds the exact zero-PII PostHog `/capture/` JSON body for an outbound kit click. */
function buildAffiliateClickBody(
  apiKey: string,
  payload: AffiliateClickPayload,
  classification: TrafficClassification,
): PostHogCaptureBody {
  const trafficSource = payload.traffic_source ?? classification.traffic_source;
  const candidateAppSource = payload.app_source ?? classification.app_source;
  const appSource =
    candidateAppSource && KNOWN_APP_SOURCES.has(candidateAppSource)
      ? candidateAppSource
      : undefined;

  return {
    api_key: apiKey,
    event: AFFILIATE_CLICK_EVENT,
    distinct_id: "anonymous",
    properties: {
      $process_person_profile: false,
      $ip: null,
      app: payload.app,
      hub: payload.hub,
      item_id: payload.item_id,
      item_name: payload.item_name,
      category: payload.category,
      price_tier: payload.price_tier,
      retailer: payload.retailer,
      paid: payload.paid,
      ...(payload.region ? { region: payload.region } : {}),
      traffic_source: trafficSource,
      ...(appSource ? { app_source: appSource } : {}),
    },
  };
}

/**
 * Fires a non-blocking, strictly cookieless `affiliate_link_clicked` event to PostHog EU
 * using `fetch(..., { keepalive: true, credentials: "omit" })` so cookies are never sent.
 * Gracefully no-ops when `NEXT_PUBLIC_POSTHOG_KEY` is unset or blank, and never throws.
 */
export function trackAffiliateClick(
  payload: AffiliateClickPayload,
  config?: PostHogConfig,
  transport?: ClickTransport,
): boolean {
  try {
    const rawKey = config ? config.apiKey : process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const apiKey = rawKey?.trim();
    if (!apiKey) return false;

    const rawHost = config ? config.host : process.env.NEXT_PUBLIC_POSTHOG_HOST;
    const host = resolvePostHogHost(rawHost);
    if (!host) return false;

    const fetchFn =
      transport?.fetch ?? (typeof fetch === "function" ? fetch.bind(globalThis) : undefined);
    if (!fetchFn) return false;

    const search =
      transport?.search ?? (typeof window !== "undefined" ? window.location.search : "");
    const referrer =
      transport?.referrer ?? (typeof document !== "undefined" ? document.referrer : "");
    const classification = classifyTrafficSource(search, referrer);

    const endpoint = `${host}/capture/`;
    const body = JSON.stringify(buildAffiliateClickBody(apiKey, payload, classification));

    void Promise.resolve(
      fetchFn(endpoint, {
        method: "POST",
        keepalive: true,
        credentials: "omit",
        mode: "cors",
        headers: { "Content-Type": "application/json" },
        body,
      }),
    ).catch(() => {
      // Click tracking is best effort and must never disrupt navigation.
    });

    return true;
  } catch {
    return false;
  }
}
