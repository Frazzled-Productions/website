import type { Metadata } from "next";
import Link from "next/link";
import { AppGuidesList } from "../components/AppGuidesList";
import { KitCallout } from "../components/ResourceKit";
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
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <h1
          className="text-4xl md:text-5xl font-bold"
          style={{ fontFamily: "var(--display)", color: "var(--text)" }}
        >
          Loop Year
        </h1>
        <a href="https://apps.apple.com/app/id6821422004" className="store-link font-bold">
          Download on the App Store
        </a>
        <Link
          href={supplies.path}
          className="ly-pill font-bold"
          style={{ color: "var(--accent)", borderColor: "var(--accent)" }}
        >
          {supplies.navLabel}
        </Link>
      </div>
      <p
        className="text-lg md:text-xl leading-relaxed mb-12"
        style={{ color: "var(--text-muted)" }}
      >
        A temperature blanket has a row for each day, in a colour that depends on
        the weather. Loop Year keeps track of the colours on your iPhone so you
        can get on with the knitting or crochet.
      </p>

      <div className="yarn mb-10" aria-hidden="true" />

      <KitCallout kit={supplies} />

      <div className="project-card p-6 mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            className="text-lg font-bold mb-1"
            style={{ fontFamily: "var(--display)", color: "var(--text)" }}
          >
            Try the temperature blanket palette planner
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Pick °C or °F, a climate preset and 8 to 12 yarn colours to test your bands on a 30-day sample strip in your browser.
          </p>
        </div>
        <Link
          href="/loop-year/planner"
          className="ly-pill font-bold shrink-0"
          style={{ color: "var(--accent)", borderColor: "var(--accent)" }}
        >
          Open palette planner
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 mb-16">
        {features.map((feature) => (
          <div key={feature.title} className="project-card p-6 rounded-lg">
            <h2
              className="text-lg font-bold mb-2"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              {feature.title}
            </h2>
            <p className="leading-relaxed" style={{ color: "var(--text-muted)" }}>
              {feature.body}
            </p>
          </div>
        ))}
      </div>

      <div className="rc-prose">
        <h2>What’s included</h2>
        <p>Your first 31 rows are free.</p>
        <ul>
          {free.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>To keep going, pay £7.99 a year or £19.99 once for lifetime access.
          The full unlock also includes:</p>
        <ul>
          {unlock.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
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
