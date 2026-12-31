import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  amazonProduct,
  kitchen,
  supplies,
  type Destination,
  type Kit,
  type Market,
  type UnitKind,
} from "../app/lib/affiliate-resources.ts";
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

const DIRECT_ASIN_PATH = /^\/dp\/[A-Z0-9]{10}$/;
const AMAZON_UK_CANONICAL = /^https:\/\/www\.amazon\.co\.uk\/dp\/[A-Z0-9]{10}\?tag=frazzledltd-21$/;
const AMAZON_US_CANONICAL = /^https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}\?tag=frazzledltd-20$/;
const GENERIC_CATEGORY_PATH =
  /^\/?$|\/collections\/|\/en-(?:gb|us)\/l\/|\/(?:yarn|packs|products)\/?$/i;

// Rule 1 allowlist: approved Amazon Associates stores + actively applied-for partner shops only.
const APPLIED_PARTNER_HOSTS: Record<string, string> = {
  LoveCrafts: "www.lovecrafts.com",
  "The Knitting Network": "www.theknittingnetwork.co.uk",
  WoolBox: "www.woolbox.co.uk",
  "Knit Picks": "www.knitpicks.com",
  Lakeland: "www.lakeland.co.uk",
};

const VALID_UNIT_KINDS = new Set<UnitKind>(["single", "set", "assortment", "bundle"]);

function assertDirectProductLink(link: Destination, market: Market, context: string) {
  const url = new URL(link.href);
  assert.equal(url.protocol, "https:", `${context} must use https`);
  assert.equal(url.searchParams.has("k"), false, `${context} must never be a search query URL`);
  assert.notEqual(url.pathname, "/s", `${context} must never use Amazon /s search`);

  const isAmazon = link.retailer === "Amazon UK" || link.retailer === "Amazon US";
  if (isAmazon) {
    const expectedHost = market === "UK" ? "www.amazon.co.uk" : "www.amazon.com";
    const expectedTag = market === "UK" ? "frazzledltd-21" : "frazzledltd-20";
    const expectedPattern = market === "UK" ? AMAZON_UK_CANONICAL : AMAZON_US_CANONICAL;
    assert.equal(url.hostname, expectedHost, `${context} must target ${expectedHost}`);
    assert.match(url.pathname, DIRECT_ASIN_PATH, `${context} must use canonical /dp/<ASIN>`);
    assert.equal(url.searchParams.get("tag"), expectedTag, `${context} must carry ${expectedTag}`);
    assert.match(link.href, expectedPattern, `${context} must match canonical tagged Amazon URL`);
    assert.equal(link.paid, true, `${context} must be marked paid`);
  } else {
    const expectedHost = APPLIED_PARTNER_HOSTS[link.retailer];
    assert.ok(
      expectedHost,
      `${context} links to disallowed or unapplied retailer "${link.retailer}" (${link.href})`,
    );
    assert.equal(
      url.hostname,
      expectedHost,
      `${context} host "${url.hostname}" must match allowlisted host "${expectedHost}"`,
    );
    assert.equal(url.searchParams.has("tag"), false, `${context} unpaid partner link must omit Amazon tag`);
    assert.doesNotMatch(
      url.pathname,
      GENERIC_CATEGORY_PATH,
      `${context} must point to a specific product page, not a generic category URL (${link.href})`,
    );
    assert.equal(link.paid, false, `${context} applied-for partner must stay unpaid until approved`);
  }
}

const MAX_DISCLOSURE_LENGTH = 160;

function extractDisclosureText(html: string): string {
  const match = html.match(/<p[^>]*data-affiliate-disclosure="true"[^>]*>([\s\S]*?)<\/p>/i);
  assert.ok(match, "expected rendered data-affiliate-disclosure paragraph");
  return match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function countDisclosureSentences(text: string): number {
  return text
    .split(/(?:[.!?]+)(?!\d)(?=\s|$)/)
    .map((part) => part.trim())
    .filter(Boolean).length;
}

for (const kit of [supplies, kitchen]) {
  test(`${kit.path} renders cookieless UK/US guides with direct product links, bundles and clean one-sentence upfront disclosure`, () => {
    const { html: defaultHtml, exports } = renderTsxModule(path.resolve("app" + kit.path, "page.tsx"));
    assert.equal((exports.metadata as { alternates: { canonical: string } }).alternates.canonical, kit.path);

    // Default SSR renders UK mode with a strictly one-sentence upfront disclosure before any anchor.
    assert.match(defaultHtml, /data-market="uk"/);
    assert.match(defaultHtml, /aria-label="Affiliate disclosure"/);
    const disclosureText = extractDisclosureText(defaultHtml);
    assert.match(disclosureText, /affiliate links/i);
    assert.match(disclosureText, /Amazon Associate/i);
    assert.match(disclosureText, /at no extra cost to you/i);
    assert.equal(countDisclosureSentences(disclosureText), 1, `disclosure must be 1 sentence: "${disclosureText}"`);
    assert.ok(
      disclosureText.length <= MAX_DISCLOSURE_LENGTH,
      `disclosure must be <= ${MAX_DISCLOSURE_LENGTH} chars (got ${disclosureText.length}): "${disclosureText}"`,
    );
    assert.ok(defaultHtml.indexOf("Amazon Associate") < defaultHtml.indexOf("<a "), "disclosure must precede all links");
    assert.doesNotMatch(defaultHtml, /Ad ·/, "individual cards and buttons must not show per-item Ad badges");
    assert.match(defaultHtml, /UK \(£\)/);
    assert.match(defaultHtml, /US \(\$\)/);

    for (const market of ["UK", "US"] as const) {
      const region = kit.regions[market];
      const { html } = renderTsxModule(path.resolve("app/components/ResourceKit.tsx"), "ResourceKit", {
        kit,
        initialMarket: market,
      });
      const currencySymbol = market === "UK" ? "£" : "$";
      assert.doesNotMatch(html, /Ad ·/, `${kit.path} (${market}) must not display per-item Ad badges`);
      assert.ok(region.bundles.length >= 2, `${kit.path} (${market}) should include at least 2 starter bundles`);

      for (const bundle of region.bundles) {
        assert.ok(bundle.items.length >= 3, `${bundle.id} should contain at least 3 direct items`);
        for (const item of bundle.items) {
          assertDirectProductLink(item.link, market, `${bundle.id}/${item.id}`);
          assert.ok(
            item.priceRange.includes(currencySymbol),
            `${item.id} priceRange must match ${market} currency`,
          );
          const rel = item.link.paid
            ? "noopener noreferrer nofollow sponsored"
            : "noopener noreferrer nofollow";
          assert.ok(
            html.includes(`href="${item.link.href.replaceAll("&", "&amp;")}" rel="${rel}"`),
            `missing anchor attributes for bundle item ${item.id}`,
          );
        }
      }

      const expectedMinCategories = 8;
      assert.ok(
        region.categories.length >= expectedMinCategories,
        `${kit.path} (${market}) should have at least ${expectedMinCategories} task-first categories`,
      );

      for (const category of region.categories) {
        assert.ok(
          VALID_UNIT_KINDS.has(category.unitKind),
          `${category.id} (${market}) must declare a valid unitKind`,
        );
        assert.ok(category.pickThisIf.length >= 3, `${category.id} (${market}) must include Pick this if guidance`);
        const tiers = new Set(category.picks.map((pick) => pick.tier));
        assert.ok(tiers.has("Budget"), `${category.id} (${market}) must include a Budget pick`);
        assert.ok(tiers.has("Mid-Range"), `${category.id} (${market}) must include a Mid-Range pick`);
        assert.ok(tiers.has("Splurge"), `${category.id} (${market}) must include a Splurge pick`);

        for (const pick of category.picks) {
          assert.equal(
            pick.unitKind,
            category.unitKind,
            `${pick.id} (${market}) has unitKind "${pick.unitKind}" inside "${category.id}" (${category.unitKind}) - single items and sets must never mix`,
          );
          assert.ok(
            pick.priceRange.includes(currencySymbol),
            `${pick.id} priceRange must include ${currencySymbol}`,
          );
          assert.ok(pick.spec.length > 5, `${pick.id} must include market-specific spec summary`);
          assert.ok(pick.whyGetIt.length > 20, `${pick.id} must include Why get it guidance`);
          assert.ok(pick.whySkipIt.length > 20, `${pick.id} must include Why skip it caveats`);
          const escapedName = pick.name.replaceAll("&", "&amp;").replaceAll("'", "&#x27;");
          assert.ok(html.includes(escapedName), `rendered ${market} page must include ${pick.name}`);
          assert.ok(html.includes(`data-tier="${pick.tier}"`), `rendered ${market} page must badge tier ${pick.tier}`);

          for (const link of pick.links) {
            assertDirectProductLink(link, market, `${pick.id}/${link.retailer}`);
            const rel = link.paid
              ? "noopener noreferrer nofollow sponsored"
              : "noopener noreferrer nofollow";
            assert.ok(
              html.includes(`href="${link.href.replaceAll("&", "&amp;")}" rel="${rel}"`),
              `missing expected anchor attributes for ${pick.id} (${link.retailer})`,
            );
            assert.ok(
              html.includes(`${link.retailer}<span class="sr-only"> for ${escapedName}`),
              `missing clean retailer button label for ${pick.id} (${link.retailer})`,
            );
          }
        }
      }

      assert.match(html, /Pick this if\.\.\./);
      assert.match(html, /Why get it/);
      assert.match(html, /Why skip it/);
    }
  });
}

test("Roast Conductor and Loop Year separate single tools from sets and enforce strict unitKind purity", () => {
  const expectedRoastCategories = [
    ["instant-read-thermometers", "single"],
    ["leave-in-probes", "single"],
    ["oven-thermometers", "single"],
    ["roasting-pan-sets", "set"],
    ["potato-roasting-trays", "single"],
    ["carving-knives", "single"],
    ["carving-boards", "single"],
    ["gravy-fat-separators", "single"],
  ] as const;

  const expectedLoopYearCategories = [
    ["colour-packs-and-bundles", "assortment"],
    ["individual-yarns", "single"],
    ["single-crochet-hooks", "single"],
    ["crochet-hook-sets", "set"],
    ["single-circular-needles", "single"],
    ["interchangeable-needle-sets", "set"],
    ["blocking-mats", "set"],
    ["yarn-storage", "single"],
  ] as const;

  for (const market of ["UK", "US"] as const) {
    assert.deepEqual(
      kitchen.regions[market].categories.map((c) => [c.id, c.unitKind]),
      expectedRoastCategories,
      `Roast Conductor (${market}) must keep single tools and pan+rack sets in distinct categories`,
    );
    const titles = kitchen.regions[market].categories.map((c) => c.title).join(" ");
    assert.doesNotMatch(titles, /gravy boat|gravy jug/i, "Roast Conductor must cut gravy boat filler");

    assert.deepEqual(
      supplies.regions[market].categories.map((c) => [c.id, c.unitKind]),
      expectedLoopYearCategories,
      `Loop Year (${market}) must separate single hooks/needles/balls from sets and multi-colour packs`,
    );

    // Every single category across both guides must have strictly uniform unitKind across all picks.
    for (const kit of [kitchen, supplies]) {
      for (const bundle of kit.regions[market].bundles) {
        assert.equal(bundle.unitKind, "bundle", `${bundle.id} must have unitKind "bundle"`);
      }
      for (const cat of kit.regions[market].categories) {
        const distinctKinds = new Set(cat.picks.map((p) => p.unitKind));
        assert.equal(
          distinctKinds.size,
          1,
          `${kit.path} (${market}) category "${cat.id}" mixes unit kinds: ${[...distinctKinds].join(", ")}`,
        );
        assert.ok(
          distinctKinds.has(cat.unitKind),
          `${kit.path} (${market}) category "${cat.id}" pick unitKind must match category unitKind`,
        );
      }
    }

    const bundleTitles = supplies.regions[market].bundles.map((b) => b.title).join(" ");
    assert.match(bundleTitles, /Crochet/i, `${market} Loop Year must include a Crochet starter bundle`);
    assert.match(bundleTitles, /Knitting/i, `${market} Loop Year must include a Knitting starter bundle`);
    const yarnPackCat = supplies.regions[market].categories[0];
    const individualYarnCat = supplies.regions[market].categories[1];
    assert.equal(yarnPackCat.toolLink?.href, "/loop-year/planner");
    assert.equal(individualYarnCat.toolLink?.href, "/loop-year/planner");

    // Pack/colour truth: multi-colour pack links must never point at single-colour Value Packs.
    for (const packPick of yarnPackCat.picks) {
      for (const link of packPick.links) {
        assert.doesNotMatch(
          link.href,
          /10-ball-value-pack|value-pack-5-x-100g/i,
          `${packPick.id} must not link a single-colour value pack in the multi-colour assortment category`,
        );
      }
    }
  }
});

test("KitBrowser switcher is strictly cookieless with zero cookies or storage APIs", () => {
  const kitBrowserSource = readFileSync(path.resolve("app/components/KitBrowser.tsx"), "utf8");
  assert.doesNotMatch(
    kitBrowserSource,
    /\b(localStorage|sessionStorage|document\.cookie|indexedDB)\b/,
    "KitBrowser must never touch cookies or browser storage",
  );
  assert.equal(amazonProduct("UK", "B07R18W3W1").href, "https://www.amazon.co.uk/dp/B07R18W3W1?tag=frazzledltd-21");
  assert.equal(amazonProduct("US", "B00GRFHXVQ").href, "https://www.amazon.com/dp/B00GRFHXVQ?tag=frazzledltd-20");
  assert.throws(() => amazonProduct("UK", "not-an-asin"));
});

function renderWithCustomLinks(links: Destination[], market: Market = "UK"): string {
  const baseRegion = kitchen.regions[market];
  const samplePick = { ...baseRegion.categories[0].picks[0], links };
  const kit: Kit = {
    ...kitchen,
    regions: {
      ...kitchen.regions,
      [market]: {
        ...baseRegion,
        bundles: [],
        categories: [{ ...baseRegion.categories[0], picks: [samplePick] }],
      },
    },
  };
  return renderTsxModule(path.resolve("app/components/ResourceKit.tsx"), "ResourceKit", {
    kit,
    initialMarket: market,
  }).html;
}

test("without tracking IDs Amazon links are unpaid and omit sponsored and Associate copy", () => {
  const links = [amazonProduct("UK", "B07R18W3W1", {}), amazonProduct("US", "B00GRFHXVQ", {})];
  for (const link of links) assert.equal(new URL(link.href).searchParams.has("tag"), false);
  const html = renderWithCustomLinks(links);
  const disclosureText = extractDisclosureText(html);
  assert.match(disclosureText, /earn no commission/i);
  assert.equal(countDisclosureSentences(disclosureText), 1);
  assert.ok(disclosureText.length <= MAX_DISCLOSURE_LENGTH);
  assert.doesNotMatch(html, /may earn|sponsored|Amazon Associate|Ad ·/);
  assert.equal(html.match(/rel="noopener noreferrer nofollow"/g)?.length, 2);
});

test("a UK tag activates one-sentence disclosure and sponsored rel on UK links without tagging US links", () => {
  const links = [
    amazonProduct("UK", "B07R18W3W1", { UK: "fixture" }),
    amazonProduct("US", "B00GRFHXVQ", { UK: "fixture" }),
  ];
  assert.equal(new URL(links[0].href).searchParams.get("tag"), "fixture");
  assert.equal(new URL(links[1].href).searchParams.has("tag"), false);
  const html = renderWithCustomLinks(links);
  const disclosureText = extractDisclosureText(html);
  assert.match(disclosureText, /as an Amazon Associate we earn from qualifying purchases at no extra cost to you/i);
  assert.equal(countDisclosureSentences(disclosureText), 1);
  assert.ok(disclosureText.length <= MAX_DISCLOSURE_LENGTH);
  assert.match(html, /rel="noopener noreferrer nofollow sponsored"[^>]*>Amazon UK/);
  assert.match(html, /rel="noopener noreferrer nofollow"[^>]*>Amazon US/);
  assert.doesNotMatch(html, /earn no commission|Ad ·/);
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
  item_id: "uk-eti-thermapen-one",
  item_name: "ETI Thermapen ONE Digital Meat Thermometer",
  category: "Instant-read thermometers",
  price_tier: "Splurge",
  retailer: "Amazon UK",
  paid: true,
  region: "uk",
};

test("trackAffiliateClick sends exact zero-PII payload with region to PostHog EU via cookieless keepalive fetch", () => {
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
      item_id: "uk-eti-thermapen-one",
      item_name: "ETI Thermapen ONE Digital Meat Thermometer",
      category: "Instant-read thermometers",
      price_tier: "Splurge",
      retailer: "Amazon UK",
      paid: true,
      region: "uk",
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
