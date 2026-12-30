import type { Metadata } from "next";
import Link from "next/link";
import { AppGuidesList } from "../components/AppGuidesList";
import { FeatureGrid, IncludedLedger, KitCallout, ToolCallout } from "../components/ResourceKit";
import { supplies } from "../lib/affiliate-resources";
import { serialiseJsonLd } from "../lib/json-ld";

const description =
  "Loop Year checks the local temperature and keeps track of the yarn colour for each row of your temperature blanket. Available on iPhone.";

export const metadata: Metadata = {
  title: "Loop Year",
  description,
  alternates: { canonical: "/loop-year" },
  openGraph: {
    title: "Loop Year | Frazzled Productions",
    description,
    url: "/loop-year",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Loop Year",
    operatingSystem: "iOS",
    applicationCategory: "LifestyleApplication",
    url: "https://frazzledproductions.com/loop-year",
    downloadUrl: "https://apps.apple.com/app/id6821422004",
    description,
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
    ],
  },
];

// Facts on this page come from loop-year AGENTS.md ("What this is" and "Current
// decisions"). No yarn brands or competitor names (a Loop Year rule).

const features = [
  {
    title: "Which yarn tonight?",
    body: "Choose a colour for each temperature range. Loop Year looks up the temperature where you live and shows you which ball of yarn to reach for.",
  },
  {
    title: "A few rows behind?",
    body: "The app fills in the days you missed. You can catch up at the weekend without looking up last Tuesday’s weather.",
  },
  {
    title: "See your colours together",
    body: "The preview shows your blanket in the colours you picked, one stripe for each day.",
  },
  {
    title: "Going back a few years?",
    body: "Loop Year uses Apple Weather. For dates before August 2021 it looks up weather station records in the Meteostat archive.",
  },
];

const free = [
  "One blanket for the current year",
  "A yarn colour for each day, including any you missed",
  "The live preview of your blanket",
  "Daily temperatures",
];

const unlock = [
  "Blankets for earlier years, including the year you were born",
  "Several blankets at once",
  "The yarn and length planner, including finishing",
  "Options to mix stitches and set your own weather rules",
];

export default function LoopYearPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serialiseJsonLd(jsonLd) }}
      />

      <section className="mb-10">
        <p
          className="text-xs font-bold tracking-widest uppercase mb-3"
          style={{ color: "var(--accent)" }}
        >
          Temperature blanket companion · iPhone
        </p>
        <h1
          className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.03] tracking-tight mb-5"
          style={{ fontFamily: "var(--display)", color: "var(--text)" }}
        >
          Loop Year
        </h1>
        <p
          className="text-lg md:text-xl leading-relaxed max-w-2xl mb-7"
          style={{ color: "var(--text-muted)" }}
        >
          A temperature blanket has a row for each day, in a colour that depends on
          the weather. Loop Year keeps track of the colours on your iPhone so you
          can get on with the knitting or crochet.
        </p>
        <div className="flex flex-wrap items-center gap-4 mb-9">
          <a href="https://apps.apple.com/app/id6821422004" className="store-link font-bold">
            Download on the App Store
          </a>
        </div>

        <figure className="yarn-card">
          <figcaption
            className="text-xs font-bold uppercase tracking-widest mb-3"
            style={{ color: "var(--accent)" }}
          >
            12-band yarn shade spectrum · 1 row per day
          </figcaption>
          <div className="yarn" aria-hidden="true" />
          <div className="yarn-scale" aria-hidden="true">
            <span>Frost · &lt;2°C</span>
            <span>Spring · 10°C</span>
            <span>Warm · 18°C</span>
            <span>Heatwave · 22°C+</span>
          </div>
        </figure>
      </section>

      <div className="utility-band mb-14">
        <KitCallout kit={supplies} tile />
        <ToolCallout
          heading="Try the temperature blanket palette planner"
          summary="Pick °C or °F, a climate preset and 8 to 12 yarn colours to test your bands on a 30-day sample strip in your browser."
          href="/loop-year/planner"
          cta="Open palette planner"
          pillClass="ly-pill"
          tile
        />
      </div>

      <FeatureGrid features={features} variant="swatches" />

      <div className="rc-prose">
        <h2>What’s included</h2>
        <IncludedLedger
          freeHeading="Start free"
          freeLead="Your first 31 rows are free."
          freeItems={free}
          unlockHeading="Full unlock · £7.99/yr or £19.99 once"
          unlockLead="To keep going, pay £7.99 a year or £19.99 once for lifetime access. The full unlock also includes:"
          unlockItems={unlock}
        />
        <p>
          You don’t need an account and you won’t see adverts. Your blankets stay on your
          iPhone.
        </p>
        <p>
          Need a hand? Visit <Link href="/loop-year/support">support</Link>.
          You can also read the <Link href="/loop-year/privacy">privacy policy</Link>{" "}
          and <Link href="/loop-year/terms">terms of use</Link>.
        </p>
      </div>

      <AppGuidesList app="loop-year" />
    </>
  );
}
