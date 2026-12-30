import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { kitchen, supplies, searches, type Kit } from "../app/lib/affiliate-resources.ts";
import {
  AFFILIATE_CLICK_EVENT,
  DEFAULT_POSTHOG_HOST,
  classifyTrafficSource,
  resolvePostHogHost,
  trackAffiliateClick,
  type AffiliateClickPayload,
  type PostHogCaptureBody,
} from "../app/lib/affiliate-tracking.ts";
import { CONTENT_SECURITY_POLICY } from "../next.config.ts";
import { renderTsxModule } from "./render-tsx.ts";

for (const kit of [supplies, kitchen]) {
  test(kit.path + " discloses before any link and renders tiered picks with verdicts", () => {
    const { html, exports } = renderTsxModule(path.resolve("app" + kit.path, "page.tsx"));
    assert.match(html, /Ad · Affiliate links/);
    assert.match(html, /may earn a small commission at no extra cost to you/);
    assert.match(html, /As an Amazon Associate, Frazzled Productions Ltd earns from qualifying purchases/);
    assert.ok(html.indexOf("Amazon Associate") < html.indexOf("<a "), "disclosure must precede all links");
    assert.equal((exports.metadata as { alternates: { canonical: string } }).alternates.canonical, kit.path);

    assert.ok(kit.categories.length >= 5, `${kit.path} should include at least 5 curated categories`);
    for (const category of kit.categories) {
      const tiers = new Set(category.picks.map((pick) => pick.tier));
      assert.ok(tiers.has("Budget"), `${category.id} must include a Budget pick`);
      assert.ok(tiers.has("Mid-Range"), `${category.id} must include a Mid-Range pick`);
      assert.ok(tiers.has("Splurge"), `${category.id} must include a Splurge pick`);

      for (const pick of category.picks) {
        assert.match(pick.priceRange, /£/, `${pick.id} must include GBP price range`);
        assert.match(pick.priceRange, /\$/, `${pick.id} must include USD price range`);
        assert.ok(pick.whyGetIt.length > 20, `${pick.id} must include Why get it guidance`);
        assert.ok(pick.whySkipIt.length > 20, `${pick.id} must include Why skip it caveats`);
        assert.doesNotMatch(pick.brand, /^(Studio Accessories|Tableware)$/i, `${pick.id} must name a real brand`);
        const escapedName = pick.name.replaceAll("&", "&amp;");
        assert.ok(html.includes(escapedName), `rendered page must include ${pick.name}`);
        assert.ok(html.includes(`data-tier="${pick.tier}"`), `rendered page must badge tier ${pick.tier}`);

        for (const { href, shop, label } of pick.links) {
          const url = new URL(href);
          assert.equal(url.protocol, "https:");
          const amazon = shop === "UK" || shop === "US";
          if (amazon) {
            assert.equal(url.hostname, shop === "UK" ? "www.amazon.co.uk" : "www.amazon.com");
            assert.equal(url.searchParams.get("tag"), shop === "UK" ? "frazzledltd-21" : "frazzledltd-20");
          } else {
            assert.equal(url.searchParams.has("tag"), false);
          }
          const rel = amazon ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow";
          const text = amazon ? "Ad · " + label : label;
          assert.ok(
            html.includes(`href="${href.replaceAll("&", "&amp;")}" rel="${rel}"`),
            `missing expected anchor attributes for ${pick.id} (${shop})`,
          );
          assert.ok(html.includes(`${text}<span class="sr-only"> for ${escapedName}`), `missing label for ${pick.id} (${shop})`);
        }
      }
    }

    assert.match(html, /Why get it/);
    assert.match(html, /Why skip it/);
  });
}

function renderWithLinks(links: ReturnType<typeof searches>): string {
  const samplePick = { ...kitchen.categories[2].picks[0], links };
  const kit: Kit = {
    ...kitchen,
    categories: [{ ...kitchen.categories[2], picks: [samplePick] }],
  };
  return renderTsxModule(path.resolve("app/components/ResourceKit.tsx"), "ResourceKit", { kit }).html;
}

test("without tracking IDs both Amazon links are unpaid", () => {
  const links = searches("tin & rack", {});
  for (const link of links) assert.equal(new URL(link.href).searchParams.has("tag"), false);
  const html = renderWithLinks(links);
  assert.match(html, /earns no commission/);
  assert.doesNotMatch(html, /may earn|sponsored|Amazon Associate|Ad ·/);
  assert.equal(html.match(/rel="noopener noreferrer nofollow"/g)?.length, 2);
});

test("a UK tag activates disclosure without tagging US links", () => {
  const links = searches("tin & rack", { UK: "fixture" });
  assert.equal(new URL(links[0].href).searchParams.get("tag"), "fixture");
  assert.equal(new URL(links[1].href).searchParams.has("tag"), false);
  const html = renderWithLinks(links);
  assert.match(html, /As an Amazon Associate, Frazzled Productions Ltd earns from qualifying purchases/);
  assert.match(html, /rel="noopener noreferrer nofollow sponsored"[^>]*>Ad · Amazon UK/);
  assert.match(html, /rel="noopener noreferrer nofollow"[^>]*>Amazon US/);
  assert.doesNotMatch(html, /earns no commission/);
  assert.doesNotMatch(html, /Ad · Amazon US/);
});

test("resource kit links are prominent in top navigation, hero/CTA areas and studio cards", () => {
  const rcLayout = readFileSync(path.resolve("app/roast-conductor/layout.tsx"), "utf8");
  const lyLayout = readFileSync(path.resolve("app/loop-year/layout.tsx"), "utf8");
  const lyPage = readFileSync(path.resolve("app/loop-year/page.tsx"), "utf8");
  const homePage = readFileSync(path.resolve("app/page.tsx"), "utf8");
  const guidesList = readFileSync(path.resolve("app/components/AppGuidesList.tsx"), "utf8");

  assert.match(rcLayout, /href="\/roast-conductor\/kit"/);
  assert.match(lyLayout, /href="\/loop-year\/supplies"/);

  const { html: rcHtml } = renderTsxModule(path.resolve("app/roast-conductor/page.tsx"));
  const { html: lyHtml } = renderTsxModule(path.resolve("app/loop-year/page.tsx"));

  assert.ok(rcHtml.includes('href="/roast-conductor/kit"'), "/roast-conductor must link to /roast-conductor/kit");
  assert.ok(
    rcHtml.indexOf('href="/roast-conductor/kit"') < rcHtml.indexOf("When do I start?"),
    "/roast-conductor/kit link must appear above the features grid",
  );

  assert.ok(lyHtml.includes('href="/loop-year/supplies"'), "/loop-year must link to /loop-year/supplies");
  assert.ok(
    lyHtml.indexOf('href="/loop-year/supplies"') < lyHtml.indexOf("Which yarn tonight?"),
    "/loop-year/supplies link must appear above the features grid",
  );
  assert.doesNotMatch(lyPage, /Stylecraft|Paintbox|Scheepjes|Malabrigo|Cascade/i, "Loop Year app page must not name yarn brands");

  assert.match(homePage, /href="\/roast-conductor\/kit"/);
  assert.match(homePage, /href="\/loop-year\/supplies"/);
  assert.doesNotMatch(guidesList, /KitLink|affiliate-resources/, "AppGuidesList must not bury kit links at page footer");
});

const sampleClick: AffiliateClickPayload = {
  app: "roast-conductor",
  hub: "/roast-conductor/kit",
  item_id: "thermoworks-thermapen-one",
  item_name: "ThermoWorks Thermapen ONE",
  category: "Instant-read meat thermometers",
  price_tier: "Splurge",
  retailer: "Amazon UK",
  paid: true,
};

test("trackAffiliateClick sends exact zero-PII payload to PostHog EU via cookieless keepalive fetch", () => {
  let fetchUrl = "";
  let fetchInit: RequestInit | undefined;

  const sent = trackAffiliateClick(
    sampleClick,
    { apiKey: "phc_test_key_123" },
    {
      fetch: async (input, init) => {
        fetchUrl = input;
        fetchInit = init;
        return { ok: true };
      },
      search: "?utm_source=roast_conductor_app",
      referrer: "https://private.example.com/secret-path?user=alice",
    },
  );

  assert.equal(sent, true);
  assert.equal(fetchUrl, `${DEFAULT_POSTHOG_HOST}/capture/`);
  assert.equal(fetchInit?.method, "POST");
  assert.equal(fetchInit?.keepalive, true);
  assert.equal(fetchInit?.credentials, "omit");
  assert.deepEqual(fetchInit?.headers, { "Content-Type": "application/json" });

  const rawJson = String(fetchInit?.body ?? "");
  const parsed = JSON.parse(rawJson) as PostHogCaptureBody;

  assert.deepEqual(parsed, {
    api_key: "phc_test_key_123",
    event: AFFILIATE_CLICK_EVENT,
    distinct_id: "anonymous",
    properties: {
      $process_person_profile: false,
      $ip: null,
      app: "roast-conductor",
      hub: "/roast-conductor/kit",
      item_id: "thermoworks-thermapen-one",
      item_name: "ThermoWorks Thermapen ONE",
      category: "Instant-read meat thermometers",
      price_tier: "Splurge",
      retailer: "Amazon UK",
      paid: true,
      traffic_source: "in_app",
      app_source: "roast_conductor_app",
    },
  });
  assert.doesNotMatch(rawJson, /secret-path|alice|private\.example\.com/);
});

test("trackAffiliateClick strips unknown raw query values like ?from=jane_smith_123_app and trims host slashes", () => {
  let fetchUrl = "";
  let fetchInit: RequestInit | undefined;

  const sent = trackAffiliateClick(
    { ...sampleClick, app_source: "jane_smith_123_app" },
    { apiKey: "phc_test_key_456", host: "https://eu.i.posthog.com/" },
    {
      fetch: async (input, init) => {
        fetchUrl = input;
        fetchInit = init;
        return { ok: true };
      },
      search: "?from=jane_smith_123_app",
      referrer: "https://www.google.co.uk/search?q=sunday+roast+thermometer",
    },
  );

  assert.equal(sent, true);
  assert.equal(fetchUrl, "https://eu.i.posthog.com/capture/");
  assert.equal(fetchInit?.credentials, "omit");
  const rawJson = String(fetchInit?.body ?? "");
  assert.doesNotMatch(rawJson, /jane_smith_123_app/);
  const parsed = JSON.parse(rawJson) as PostHogCaptureBody;
  assert.equal(parsed.properties.traffic_source, "search");
  assert.equal("app_source" in parsed.properties, false);
});

test("trackAffiliateClick safely no-ops when key is unset or host is insecure", () => {
  let called = false;
  const transport = {
    fetch: async () => {
      called = true;
    },
  };

  assert.equal(trackAffiliateClick(sampleClick, { apiKey: undefined }, transport), false);
  assert.equal(trackAffiliateClick(sampleClick, { apiKey: "   " }, transport), false);
  assert.equal(trackAffiliateClick(sampleClick, { apiKey: "phc_key", host: "http://eu.i.posthog.com" }, transport), false);
  assert.equal(resolvePostHogHost("http://insecure.example.com"), null);
  assert.equal(called, false);
});

test("classifyTrafficSource strictly allowlists known app_source values and classifies referrers", () => {
  assert.deepEqual(classifyTrafficSource("?utm_source=loop_year_app", ""), {
    traffic_source: "in_app",
    app_source: "loop_year_app",
  });
  assert.deepEqual(classifyTrafficSource("?from=roast_conductor_app", "https://www.google.com/"), {
    traffic_source: "in_app",
    app_source: "roast_conductor_app",
  });
  assert.deepEqual(classifyTrafficSource("?utm_source=koinori_app", ""), {
    traffic_source: "in_app",
    app_source: "koinori_app",
  });
  assert.deepEqual(classifyTrafficSource("?from=app", ""), {
    traffic_source: "in_app",
  });
  assert.deepEqual(classifyTrafficSource("?from=jane_smith_123_app", ""), {
    traffic_source: "direct",
  });
  assert.deepEqual(classifyTrafficSource("?utm_source=jane_smith_123_app", "https://www.reddit.com/r/Cooking/"), {
    traffic_source: "social",
  });

  for (const ref of [
    "https://www.google.com/search?q=temperature+blanket+yarn",
    "https://www.google.co.uk/search?q=thermapen",
    "https://www.bing.com/search?q=roast+tin",
    "https://duckduckgo.com/?q=crochet+hooks",
    "https://www.ecosia.org/search?q=stylecraft",
    "https://uk.search.yahoo.com/search?p=carving+knife",
    "https://kagi.com/search?q=chiaogoo",
  ]) {
    assert.deepEqual(classifyTrafficSource("", ref), { traffic_source: "search" }, ref);
  }

  for (const ref of [
    "https://www.reddit.com/r/Cooking/comments/123/",
    "https://old.reddit.com/r/temperatureblanket/",
    "https://t.co/abc123",
    "https://x.com/frazzled/status/1",
    "https://twitter.com/home",
    "https://l.instagram.com/?u=https%3A%2F%2Ffrazzledproductions.com",
    "https://www.threads.net/@user",
    "https://bsky.app/profile/example",
    "https://m.facebook.com/",
    "https://www.tiktok.com/@creator",
  ]) {
    assert.deepEqual(classifyTrafficSource("", ref), { traffic_source: "social" }, ref);
  }

  assert.deepEqual(classifyTrafficSource("", "https://frazzledproductions.com/roast-conductor"), {
    traffic_source: "internal",
  });
  assert.deepEqual(classifyTrafficSource("", "https://www.koinori.com/"), {
    traffic_source: "internal",
  });
  assert.deepEqual(classifyTrafficSource("", ""), { traffic_source: "direct" });
  assert.deepEqual(classifyTrafficSource("", "https://seriouseats.com/best-thermometers"), {
    traffic_source: "referral",
  });
  assert.deepEqual(classifyTrafficSource("", "https://google.evil.com/phish"), {
    traffic_source: "referral",
  });
});

test("CSP allows PostHog EU connect-src in both next.config.ts and public/_headers", () => {
  assert.match(CONTENT_SECURITY_POLICY, /connect-src [^;]*https:\/\/eu\.i\.posthog\.com/);
  const headersFile = readFileSync(path.resolve("public/_headers"), "utf8");
  assert.match(headersFile, /connect-src [^;]*https:\/\/eu\.i\.posthog\.com/);
});

test("SEO guide articles and guide indexes surface the shared kit callout for Roast Conductor and Loop Year only", () => {
  const baseGuide = {
    title: "Sample guide",
    description: "Sample guide description",
    slug: "sample-guide",
    primaryKeyword: "sample",
    secondaryKeywords: [],
    campaign: "sample-campaign",
    status: "published" as const,
    updated: "2026-12-30",
    howTo: false,
    sources: [],
    html: "<p>Guide body</p>",
    markdown: "# Sample guide\n\nGuide body",
  };

  for (const [app, expectedHref] of [
    ["roast-conductor", "/roast-conductor/kit"],
    ["loop-year", "/loop-year/supplies"],
  ] as const) {
    const guide = { ...baseGuide, app, route: `/${app}/guides/sample-guide` };
    const { html: articleHtml } = renderTsxModule(path.resolve("app/components/GuideArticle.tsx"), "GuideArticle", {
      guide,
    });
    const { html: indexHtml } = renderTsxModule(path.resolve("app/components/GuideIndex.tsx"), "GuideIndex", {
      app,
      guides: [guide],
    });
    assert.ok(articleHtml.includes(`href="${expectedHref}"`), `GuideArticle(${app}) must link to ${expectedHref}`);
    assert.ok(indexHtml.includes(`href="${expectedHref}"`), `GuideIndex(${app}) must link to ${expectedHref}`);
  }

  const koinoriGuide = { ...baseGuide, app: "koinori" as const, route: "/koinori/guides/sample-guide" };
  const { html: koinoriArticle } = renderTsxModule(path.resolve("app/components/GuideArticle.tsx"), "GuideArticle", {
    guide: koinoriGuide,
  });
  assert.doesNotMatch(koinoriArticle, /\/roast-conductor\/kit|\/loop-year\/supplies/);
});
