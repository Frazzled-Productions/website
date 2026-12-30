import type { Metadata } from "next";
import Link from "next/link";
import type { Kit, Market } from "../lib/affiliate-resources";
import { KitBrowser } from "./KitBrowser";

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

export function ResourceKit({ kit, initialMarket = "UK" }: { kit: Kit; initialMarket?: Market }) {
  return <KitBrowser kit={kit} initialMarket={initialMarket} />;
}
