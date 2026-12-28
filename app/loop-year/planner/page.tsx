import type { Metadata } from "next";
import Link from "next/link";
import { serialiseJsonLd } from "../../lib/json-ld";
import { BlanketPlanner } from "./BlanketPlanner";

const PAGE_URL = "https://frazzledproductions.com/loop-year/planner";
const APP_STORE_URL = "https://apps.apple.com/app/id6821422004";

export const metadata: Metadata = {
  title: { absolute: "Temperature Blanket Palette Planner | Loop Year" },
  description:
    "Plan your temperature blanket colour chart in °C or °F with 8 to 12 yarn bands, compare UK mild, cold winter and warm summer presets, and preview a 30-day blanket strip.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Temperature Blanket Palette Planner | Loop Year",
    description:
      "Plan your temperature blanket colour chart in °C or °F with 8 to 12 yarn bands, compare UK mild, cold winter and warm summer presets, and preview a 30-day blanket strip.",
    url: "/loop-year/planner",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Temperature Blanket Palette Planner",
    url: PAGE_URL,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "GBP",
    },
    publisher: {
      "@type": "Organization",
      name: "Frazzled Productions",
      url: "https://frazzledproductions.com",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Frazzled Productions",
        item: "https://frazzledproductions.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Loop Year",
        item: "https://frazzledproductions.com/loop-year",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Temperature Blanket Palette Planner",
        item: PAGE_URL,
      },
    ],
  },
];

export default function LoopYearPlannerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serialiseJsonLd(jsonLd) }}
      />

      <p
        className="text-xs font-bold tracking-widest uppercase mb-3"
        style={{ color: "var(--accent)" }}
      >
        Free blanket tool
      </p>
      <h1
        className="text-4xl md:text-5xl font-bold mb-4"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        Temperature blanket palette planner
      </h1>
      <p
        className="text-lg leading-relaxed mb-10"
        style={{ color: "var(--text-muted)" }}
      >
        Pick °C or °F, a climate preset and between 8 and 12 yarn colours to see how
        your temperature ranges balance out across a sample 30-day blanket strip before
        you cast on.
      </p>

      <BlanketPlanner />

      <section className="ly-tool-panel p-6 md:p-8 mt-12">
        <h2
          className="text-2xl font-bold mb-3"
          style={{ fontFamily: "var(--display)", color: "var(--text)" }}
        >
          Track real daily weather on your iPhone with Loop Year
        </h2>
        <p className="leading-relaxed mb-4" style={{ color: "var(--text-muted)" }}>
          Once you are happy with your colours, Loop Year looks up each day&apos;s temperature
          for your town, fills in any days you fell behind on, and builds a live preview of
          your whole year&apos;s blanket. It uses Apple Weather, plus Meteostat weather station
          records for earlier years.
        </p>
        <p className="leading-relaxed mb-6" style={{ color: "var(--text-muted)" }}>
          Your first 31 rows are free. Full access is £7.99 a year or £19.99 once for
          lifetime access, with Family Sharing on both, no account and no adverts.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <a href={APP_STORE_URL} className="store-link font-bold">
            Download Loop Year on the App Store
          </a>
          <Link href="/loop-year" className="rc-nav-link text-sm font-semibold underline">
            See everything Loop Year does
          </Link>
        </div>
      </section>
    </>
  );
}
