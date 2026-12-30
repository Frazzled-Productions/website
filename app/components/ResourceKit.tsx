import type { Metadata } from "next";
import Link from "next/link";
import type { Kit } from "../lib/affiliate-resources";
import { AffiliateLink } from "./AffiliateLink";

const YARN_PIPS = ["#4E74C4", "#8FB8E8", "#5E9E4E", "#E9853A", "#CB4436", "#9C2A4B"] as const;

export function PageIntro({
  eyebrow,
  title,
  lead,
  leadClassName = "mb-7",
}: {
  eyebrow: string;
  title: string;
  lead: string;
  leadClassName?: string;
}) {
  return (
    <>
      <p className="page-eyebrow">{eyebrow}</p>
      <h1 className="page-title">{title}</h1>
      <p className={`page-lead ${leadClassName}`}>{lead}</p>
    </>
  );
}

export function kitMetadata(kit: Kit): Metadata {
  return {
    title: kit.title,
    description: kit.description,
    alternates: { canonical: kit.path },
    openGraph: { title: kit.title, description: kit.description, url: kit.path },
  };
}

export function FeatureGrid({
  features,
  variant = "numbered",
}: {
  features: ReadonlyArray<{ title: string; body: string }>;
  variant?: "numbered" | "swatches";
}) {
  return (
    <div className="feature-ledger mb-14">
      {features.map((feature, index) => (
        <div key={feature.title} className="feature-ledger-item">
          {variant === "numbered" && (
            <span className="feature-index" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
          )}
          <h2
            className="text-lg font-bold mb-2 tracking-tight"
            style={{ fontFamily: "var(--display)", color: "var(--text)" }}
          >
            {variant === "swatches" && (
              <span
                className="feature-swatch-pip"
                style={{ backgroundColor: YARN_PIPS[index % YARN_PIPS.length] }}
                aria-hidden="true"
              />
            )}
            {feature.title}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {feature.body}
          </p>
        </div>
      ))}
    </div>
  );
}

export function ToolCallout({
  heading,
  summary,
  href,
  cta,
  pillClass,
  compact = false,
  tile = false,
}: {
  heading: string;
  summary: string;
  href: string;
  cta: string;
  pillClass: "rc-pill" | "ly-pill";
  compact?: boolean;
  tile?: boolean;
}) {
  if (tile) {
    return (
      <aside aria-label={heading} className="utility-tile">
        <div>
          <h2
            className="text-lg font-bold mb-1.5 tracking-tight"
            style={{ fontFamily: "var(--display)", color: "var(--text)", marginTop: 0 }}
          >
            {heading}
          </h2>
          <p className="text-sm leading-relaxed mb-0" style={{ color: "var(--text-muted)" }}>
            {summary}
          </p>
        </div>
        <div>
          <Link
            href={href}
            className={`${pillClass} font-bold`}
            style={{ color: "var(--accent)", borderColor: "var(--accent)", textDecoration: "none" }}
          >
            {cta}
          </Link>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label={heading}
      className={`project-card ${compact ? "p-5 my-8" : "p-6 mb-6"} flex flex-wrap items-center justify-between gap-4`}
    >
      <div className="max-w-lg">
        <h2
          className="text-lg font-bold mb-1 tracking-tight"
          style={{ fontFamily: "var(--display)", color: "var(--text)", marginTop: 0 }}
        >
          {heading}
        </h2>
        <p className="text-sm leading-relaxed mb-0" style={{ color: "var(--text-muted)" }}>
          {summary}
        </p>
      </div>
      <Link
        href={href}
        className={`${pillClass} font-bold shrink-0`}
        style={{ color: "var(--accent)", borderColor: "var(--accent)", textDecoration: "none" }}
      >
        {cta}
      </Link>
    </aside>
  );
}

export function KitCallout({
  kit,
  compact = false,
  tile = false,
}: {
  kit: Kit;
  compact?: boolean;
  tile?: boolean;
}) {
  return (
    <ToolCallout
      heading={kit.calloutHeading}
      summary={kit.calloutSummary}
      href={kit.path}
      cta={kit.calloutCta}
      pillClass={kit.pillClass}
      compact={compact}
      tile={tile}
    />
  );
}

export function IncludedLedger({
  freeHeading,
  freeLead,
  freeItems,
  unlockHeading,
  unlockLead,
  unlockItems,
}: {
  freeHeading: string;
  freeLead: string;
  freeItems: ReadonlyArray<string>;
  unlockHeading: string;
  unlockLead: string;
  unlockItems: ReadonlyArray<string>;
}) {
  return (
    <div className="included-grid">
      <div className="included-col">
        <h3 className="!mt-0 !mb-3">{freeHeading}</h3>
        <p className="text-sm">{freeLead}</p>
        <ul className="!mb-0 text-sm">
          {freeItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="included-col included-col--accent">
        <h3 className="!mt-0 !mb-3">{unlockHeading}</h3>
        <p className="text-sm">{unlockLead}</p>
        <ul className="!mb-0 text-sm">
          {unlockItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ResourceKit({ kit }: { kit: Kit }) {
  const allLinks = kit.categories.flatMap((category) => category.picks.flatMap((pick) => pick.links));
  const paid = allLinks.some((link) => link.paid);
  const unpaid = allLinks.some((link) => !link.paid);
  const associate = allLinks.some((link) => link.paid && (link.shop === "UK" || link.shop === "US"));

  return (
    <div className="rc-prose">
      <p
        className="text-xs font-bold tracking-widest uppercase mb-3"
        style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
      >
        {kit.app === "roast-conductor" ? "Curated kitchen equipment" : "Curated craft supplies"}
      </p>
      <h1
        className="text-4xl md:text-5xl font-bold tracking-tight mb-5"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        {kit.title}
      </h1>
      <p className="text-lg leading-relaxed max-w-3xl mb-7">{kit.intro}</p>

      <aside className="kit-disclosure p-4 sm:p-5 mb-8" aria-label="Affiliate disclosure">
        <strong className="block text-sm mb-1">{paid ? "Ad · Affiliate links" : "Affiliate disclosure"}</strong>
        <p className="mb-0 text-sm leading-relaxed">
          {paid
            ? "If you buy through a link marked Ad, Frazzled Productions Ltd may earn a small commission at no extra cost to you."
            : "Frazzled Productions Ltd earns no commission from these recommendations."}
          {associate && " As an Amazon Associate, Frazzled Productions Ltd earns from qualifying purchases."}
          {paid && unpaid && " Retailers without an Ad label are unpaid recommendations."}
          {" Prices are typical UK and US retail ranges and change with sales and stock."}
        </p>
      </aside>

      <nav aria-label="Kit categories" className="flex flex-wrap gap-2 mb-12">
        {kit.categories.map((category) => (
          <a key={category.id} href={`#${category.id}`} className="kit-jump-link">
            {category.title}
          </a>
        ))}
      </nav>

      {kit.categories.map((category, categoryIndex) => (
        <section
          key={category.id}
          id={category.id}
          aria-label={category.title}
          className="kit-category-head mb-14 scroll-mt-8"
        >
          <div className="mb-6">
            <span className="feature-index" aria-hidden="true">
              {String(categoryIndex + 1).padStart(2, "0")}
            </span>
            <h2 className="!mt-0 !mb-2 text-2xl sm:text-3xl tracking-tight">{category.title}</h2>
            <p className="!mb-0 max-w-2xl">{category.summary}</p>
          </div>
          <div className="grid gap-5">
            {category.picks.map((pick) => (
              <article key={pick.id} data-tier={pick.tier} className="kit-card">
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

                <h3 className="!mt-1 !mb-4 text-xl font-bold tracking-tight" style={{ color: "var(--text)" }}>
                  {pick.name}
                </h3>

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
                  {pick.links.map(({ shop, href, label, paid: isPaid }) => (
                    <AffiliateLink
                      key={shop}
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
                        retailer: label,
                        paid: isPaid,
                      }}
                    >
                      {isPaid && "Ad · "}
                      {label}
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
