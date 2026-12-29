import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Loop Year terms of use",
  description:
    "The terms for the Loop Year iPhone app: Apple's standard licence, the payment options, refunds through Apple, and where the weather data comes from.",
  alternates: { canonical: "/loop-year/terms" },
  openGraph: {
    title: "Loop Year terms of use | Frazzled Productions",
    description:
      "The terms for the Loop Year iPhone app: Apple's standard licence, the payment options, refunds through Apple, and where the weather data comes from.",
    url: "/loop-year/terms",
  },
};

// Loop Year has no custom licence agreement: the App Store's standard one applies (Apple
// "Licensed Application End User License Agreement"). This page points to it and states
// only facts held elsewhere: the price and Family Sharing (loop-year AGENTS.md), the weather
// credits (loop-year WeatherCreditWording.swift, docs/weather-data.md). Do not add legal
// terms here without Fraser's sign-off.

const contactEmail = "support@frazzledproductions.com";
const appleEula = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

export default function LoopYearTermsPage() {
  return (
    <article className="rc-prose">
      <h1
        className="text-4xl md:text-5xl font-bold mb-4"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        Loop Year terms of use
      </h1>
      <p>Effective 13 December 2026</p>

      <p className="text-lg">
        <strong>In short:</strong> Loop Year is licensed to you under Apple&apos;s
        standard licence agreement for App Store apps. Apple handles payments and refunds. This
        page explains those points in plain English; it does not replace
        Apple&apos;s agreement.
      </p>

      <h2>Who we are</h2>
      <p>
        Loop Year is made by Frazzled Productions Ltd, a company registered in
        England and Wales (company number 17258540), registered office 71-75
        Shelton Street, Covent Garden, London, WC2H 9JQ. Contact us at{" "}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
      </p>

      <h2>Your licence</h2>
      <p>
        Your use of Loop Year is covered by Apple&apos;s{" "}
        <a href={appleEula} target="_blank" rel="noopener noreferrer">
          Licensed Application End User License Agreement
        </a>
        , which applies to apps on the App Store that do not have their own.
        Frazzled Productions Ltd is the Application Provider under that
        agreement.
      </p>

      <h2>What Loop Year costs</h2>
      <ul>
        <li>
          Loop Year is free to download. Your first 31 rows are free.
        </li>
        <li>
          In the UK, full access costs £7.99 a year or a one-off payment of
          £19.99 for lifetime access. The App Store shows the price where you are.
        </li>
        <li>
          Family Sharing covers both the yearly subscription and the
          lifetime unlock.
        </li>
        <li>
          If you change iPhone, tap <strong>Restore purchases</strong> in{" "}
          <strong>Blanket settings</strong>, using the same Apple Account.
        </li>
        <li>
          Apple takes the payment. To ask for a refund, use Apple&apos;s{" "}
          <a
            href="https://reportaproblem.apple.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Report a Problem
          </a>{" "}
          page. Nothing here affects your statutory rights.
        </li>
      </ul>

      <h2>Weather data</h2>
      <p>
        Each row&apos;s colour is worked out from weather records: Apple Weather
        for days from 1 August 2021, and{" "}
        <a href="https://meteostat.net" target="_blank" rel="noopener noreferrer">
          Meteostat
        </a>{" "}
        and{" "}
        <a
          href="https://dev.meteostat.net/providers"
          target="_blank"
          rel="noopener noreferrer"
        >
          its data providers
        </a>{" "}
        for earlier days, under the{" "}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
        >
          CC BY 4.0 licence
        </a>
        . Loop Year removes Meteostat values that come only from weather models
        and fills gaps from nearby stations. Weather records can have gaps or
        mistakes. Where there is no record for a day, Loop Year shows the gap
        rather than inventing a temperature, and you can colour any row by hand.
      </p>

      <h2>Your data</h2>
      <p>
        How the app handles your data is set out in the{" "}
        <Link href="/loop-year/privacy">Loop Year privacy policy</Link>.
      </p>

      <h2>Help</h2>
      <p>
        See <Link href="/loop-year/support">Loop Year support</Link>, or email{" "}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
      </p>

      <h2>Changes to these terms</h2>
      <p>
        If anything here changes, we will update this page and its effective
        date.
      </p>
    </article>
  );
}
