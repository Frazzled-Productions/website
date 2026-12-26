import type { Metadata } from "next";
import Link from "next/link";
import { AppGuidesList } from "../components/AppGuidesList";

export const metadata: Metadata = {
  title: "Loop Year",
  description:
    "Loop Year is an iPhone companion for crochet and knitted temperature blankets: it looks up each day's weather where you live and tells you which colour tonight's row should be.",
};

// Facts on this page come from loop-year AGENTS.md ("What this is" and "Current
// decisions"). No yarn brands or competitor names (a Loop Year rule). The app is not
// on the App Store yet, so the badge is plain text with no store link; swap it for the
// App Store link (as on the Roast Conductor page) once the app is live.

const features = [
  {
    title: "Tonight's row",
    body: "Each evening Loop Year shows the colour for today's row, worked out from the day's temperature where you live and the colour you gave each temperature band.",
  },
  {
    title: "Fills itself in",
    body: "Days fill automatically, and if you miss a few evenings it catches up, so you can pick up where you left off.",
  },
  {
    title: "See the blanket grow",
    body: "A live preview shows the blanket so far, one row a day, in your own colours.",
  },
  {
    title: "Weather you can trust",
    body: "Temperatures come from Apple Weather. For days before August 2021, such as a birth-year blanket, Loop Year uses Meteostat's open archive of weather station records. It never makes up a temperature.",
  },
];

const free = [
  "One blanket for the current year",
  "The full daily tracker: tonight's row, automatic fill and catch-up",
  "The live preview of your blanket",
  "Every temperature, for every day",
];

const unlock = [
  "Blankets for past years and your birth year",
  "Several blankets at once",
  "The yarn and length planner, including finishing",
  "A stitch mix and weather rules",
];

export default function LoopYearPage() {
  return (
    <>
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <h1
          className="text-4xl md:text-5xl font-bold"
          style={{ fontFamily: "var(--display)", color: "var(--text)" }}
        >
          Loop Year
        </h1>
        <span
          className="text-xs tracking-widest px-3 py-1 rounded-full border"
          style={{
            fontFamily: "var(--body)",
            color: "var(--accent)",
            borderColor: "var(--accent)",
          }}
        >
          Coming to the App Store
        </span>
      </div>
      <p
        className="text-lg md:text-xl leading-relaxed mb-12"
        style={{ color: "var(--text-muted)" }}
      >
        A daily companion for crochet and knitted temperature blankets. An iPhone
        app that looks up each day&apos;s weather where you live and tells you which
        colour tonight&apos;s row should be.
      </p>

      <div className="yarn mb-10" aria-hidden="true" />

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
        <h2>Free, with a one-time unlock</h2>
        <p>Free:</p>
        <ul>
          {free.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>A single £2.99 purchase adds:</p>
        <ul>
          {unlock.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>
          No subscription, no account and no adverts. Your blankets stay on your
          iPhone.
        </p>
        <p>
          Questions? See <Link href="/loop-year/support">support</Link>. How the app
          treats your data is in the{" "}
          <Link href="/loop-year/privacy">privacy policy</Link>, and the licence
          and unlock in the <Link href="/loop-year/terms">terms of use</Link>.
        </p>
      </div>

      <AppGuidesList app="loop-year" />
    </>
  );
}
