"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Destination, Kit, Market, UnitKind } from "../lib/affiliate-resources";
import { AffiliateLink } from "./AffiliateLink";

function unitKindLabel(kind: UnitKind, market: Market): string {
  switch (kind) {
    case "single":
      return "Single items";
    case "set":
      return "Complete sets";
    case "assortment":
      return market === "US" ? "Multi-color packs" : "Multi-colour packs";
    case "bundle":
      return "Starter bundles";
  }
}

function readHashMarket(): Market | null {
  if (typeof window === "undefined") return null;
  const hash = window.location.hash.trim().toLowerCase();
  if (hash === "#us") return "US";
  if (hash === "#uk") return "UK";
  return null;
}

function collectRegionLinks(kit: Kit, market: Market): Destination[] {
  const region = kit.regions[market];
  return [
    ...region.bundles.flatMap((bundle) => bundle.items.map((item) => item.link)),
    ...region.categories.flatMap((category) => category.picks.flatMap((pick) => pick.links)),
  ];
}

export function KitBrowser({ kit, initialMarket = "UK" }: { kit: Kit; initialMarket?: Market }) {
  const [market, setMarket] = useState<Market>(initialMarket);

  useEffect(() => {
    const syncFromHash = () => {
      const fromHash = readHashMarket();
      if (fromHash) setMarket(fromHash);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const selectMarket = (next: Market) => {
    setMarket(next);
    if (typeof window !== "undefined") {
      const current = window.location.hash.trim().toLowerCase();
      if (!current || current === "#uk" || current === "#us") {
        window.history.replaceState(null, "", `#${next.toLowerCase()}`);
      }
    }
  };

  const region = kit.regions[market];
  const regionCode = market.toLowerCase() as "uk" | "us";
  const allLinks = collectRegionLinks(kit, market);
  const paid = allLinks.some((link) => link.paid);
  const unpaid = allLinks.some((link) => !link.paid);
  const associate = allLinks.some((link) => link.paid && (link.market === "UK" || link.market === "US"));

  return (
    <div className="rc-prose" data-market={regionCode}>
      <p
        className="text-xs font-bold tracking-widest uppercase mb-3"
        style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
      >
        {kit.eyebrow}
      </p>
      <h1
        className="text-4xl md:text-5xl font-bold tracking-tight mb-5"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        {kit.title}
      </h1>
      <p className="text-lg leading-relaxed max-w-3xl mb-7">{kit.intro}</p>

      <aside className="kit-disclosure p-4 sm:p-5 mb-6" aria-label="Affiliate disclosure">
        <strong className="block text-sm mb-1">Affiliate disclosure</strong>
        <p className="mb-0 text-sm leading-relaxed">
          {paid
            ? "Some links on this page are affiliate links. If you buy through them, Frazzled Productions Ltd may earn a small commission at no extra cost to you."
            : "Frazzled Productions Ltd earns no commission from these recommendations."}
          {associate && " As an Amazon Associate, Frazzled Productions Ltd earns from qualifying purchases."}
          {paid && unpaid && " Specialist retailers without active affiliate links yet are unpaid recommendations."}
          {" Prices are typical retail ranges and change with sales and stock."}
        </p>
      </aside>

      <div className="kit-region-bar mb-7" role="region" aria-label="Country and unit switcher">
        <div className="kit-region-copy">
          <span className="kit-region-label">Shopping from</span>
          <span className="kit-region-note">{region.unitNote}</span>
        </div>
        <div className="kit-segmented" role="group" aria-label="Choose UK or US guide">
          {(["UK", "US"] as const).map((option) => (
            <button
              key={option}
              type="button"
              className="kit-segment-btn"
              aria-pressed={market === option}
              onClick={() => selectMarket(option)}
            >
              {kit.regions[option].currencyLabel}
            </button>
          ))}
        </div>
      </div>

      <nav aria-label="Kit categories" className="flex flex-wrap gap-2 mb-10">
        <a href="#starter-bundles" className="kit-jump-link">
          Starter bundles
        </a>
        {region.categories.map((category) => (
          <a key={category.id} href={`#${category.id}`} className="kit-jump-link">
            {category.title}
          </a>
        ))}
      </nav>

      <section id="starter-bundles" aria-label={region.bundlesHeading} className="kit-bundles-section mb-14 scroll-mt-8">
        <div className="mb-5">
          <span className="feature-index" aria-hidden="true">
            Quick start
          </span>
          <h2 className="!mt-0 !mb-2 text-2xl sm:text-3xl tracking-tight">{region.bundlesHeading}</h2>
          <p className="!mb-0 max-w-2xl">{region.bundlesIntro}</p>
        </div>

        <div className="kit-bundles-grid">
          {region.bundles.map((bundle) => (
            <article key={bundle.id} className="kit-bundle-card">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                <h3 className="!m-0 text-xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
                  {bundle.title}
                </h3>
                <span className="kit-price-badge">{bundle.totalEstimate}</span>
              </div>
              <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-muted)" }}>
                {bundle.subtitle}
              </p>
              <ul className="kit-bundle-list !m-0 !p-0 !list-none">
                {bundle.items.map((item) => (
                  <li key={item.id} className="kit-bundle-row">
                    <div className="kit-bundle-item-meta">
                      <span className="kit-bundle-role">{item.role}</span>
                      <span className="kit-bundle-name">{item.name}</span>
                      <span className="kit-bundle-price">{item.priceRange}</span>
                    </div>
                    <AffiliateLink
                      href={item.link.href}
                      paid={item.link.paid}
                      className="kit-retailer-link shrink-0"
                      tracking={{
                        app: kit.app,
                        hub: kit.path,
                        item_id: item.id,
                        item_name: item.name,
                        category: bundle.title,
                        price_tier: "Bundle",
                        retailer: item.link.retailer,
                        paid: item.link.paid,
                        region: regionCode,
                      }}
                    >
                      {item.link.retailer}
                      <span className="sr-only"> for {item.name}</span>
                    </AffiliateLink>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {region.categories.map((category, categoryIndex) => (
        <section
          key={category.id}
          id={category.id}
          aria-label={category.title}
          data-unit-kind={category.unitKind}
          className="kit-category-head mb-14 scroll-mt-8"
        >
          <div className="mb-5">
            <span className="feature-index" aria-hidden="true">
              {String(categoryIndex + 1).padStart(2, "0")} · {unitKindLabel(category.unitKind, market)}
            </span>
            <h2 className="!mt-0 !mb-2 text-2xl sm:text-3xl tracking-tight">{category.title}</h2>
            <p className="!mb-0 max-w-2xl">{category.summary}</p>
          </div>

          {category.toolLink && (
            <div className="kit-tool-strip mb-5">
              <p className="!m-0 text-sm leading-relaxed">{category.toolLink.text}</p>
              <Link href={category.toolLink.href} className="kit-tool-cta">
                {category.toolLink.cta}
              </Link>
            </div>
          )}

          <aside className="kit-quick-guide mb-6" aria-label={`Quick guide for ${category.title}`}>
            <p className="kit-quick-guide-title">Pick this if...</p>
            <ul className="kit-quick-guide-list !m-0 !p-0 !list-none">
              {category.pickThisIf.map((choice) => (
                <li key={choice.condition} className="kit-quick-guide-item">
                  <span>{choice.condition}:</span> <strong>{choice.recommendation}</strong>
                </li>
              ))}
            </ul>
          </aside>

          <div className="grid gap-5">
            {category.picks.map((pick) => (
              <article key={pick.id} data-tier={pick.tier} data-unit-kind={pick.unitKind} className="kit-card">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="kit-tier" data-tier={pick.tier}>
                      {pick.tier}
                    </span>
                    <span
                      className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {pick.brand}
                    </span>
                  </div>
                  <span className="kit-price-badge">{pick.priceRange}</span>
                </div>

                <h3 className="!mt-1 !mb-1 text-xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
                  {pick.name}
                </h3>
                <p className="kit-spec-line !mb-4">{pick.spec}</p>

                <dl className="kit-verdict mb-4">
                  <div className="kit-verdict-col">
                    <dt
                      className="text-xs font-bold uppercase tracking-wider mb-1.5"
                      style={{ color: "var(--text)" }}
                    >
                      Why get it
                    </dt>
                    <dd className="m-0 text-sm leading-relaxed">{pick.whyGetIt}</dd>
                  </div>
                  <div className="kit-verdict-col">
                    <dt
                      className="text-xs font-bold uppercase tracking-wider mb-1.5"
                      style={{ color: "var(--text)" }}
                    >
                      Why skip it
                    </dt>
                    <dd className="m-0 text-sm leading-relaxed">{pick.whySkipIt}</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-2.5">
                  {pick.links.map(({ retailer, href, paid: isPaid }) => (
                    <AffiliateLink
                      key={href}
                      href={href}
                      paid={isPaid}
                      className="kit-retailer-link"
                      tracking={{
                        app: kit.app,
                        hub: kit.path,
                        item_id: pick.id,
                        item_name: pick.name,
                        category: category.title,
                        price_tier: pick.tier,
                        retailer,
                        paid: isPaid,
                        region: regionCode,
                      }}
                    >
                      {retailer}
                      <span className="sr-only"> for {pick.name}</span>
                    </AffiliateLink>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
