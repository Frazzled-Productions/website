import type { Metadata } from "next";
import Link from "next/link";

const title = "Koinori terms of use";
const description =
  "The terms for the Koinori app: Apple's standard licence agreement, App Store billing and refunds, and the optional AI tutor study aid.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/koinori/terms" },
  openGraph: {
    title,
    description,
    url: "/koinori/terms",
    images: [
      {
        url: "/images/koinori/og-koinori.png",
        width: 1200,
        height: 630,
        alt: "Koinori for iPhone with the Kiln Seal icon and live app previews",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/koinori/og-koinori.png"],
  },
};

const contactEmail = "hello@koinori.com";
const appleEula = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

export default function KoinoriTermsPage() {
  return (
    <article className="rc-prose">
      <h1
        className="text-4xl md:text-5xl font-bold mb-4"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        Koinori terms of use
      </h1>
      <p>Effective 28 December 2026</p>

      <p className="text-lg">
        <strong>In short:</strong> Koinori is licensed to you under Apple&apos;s
        standard licence agreement for App Store apps. Apple handles App Store
        payments, renewals and refunds. This page explains those points in plain
        English; it does not replace Apple&apos;s agreement.
      </p>

      <h2>Who we are</h2>
      <p>
        Koinori is made by Frazzled Productions Ltd, a company registered in
        England and Wales (company number 17258540), registered office 71-75
        Shelton Street, Covent Garden, London, WC2H 9JQ. Contact us at{" "}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
      </p>

      <h2>Your licence</h2>
      <p>
        Your use of Koinori is covered by Apple&apos;s{" "}
        <a href={appleEula} target="_blank" rel="noopener noreferrer">
          Licensed Application End User License Agreement
        </a>
        , which applies to apps on the App Store that do not have a custom
        licence. Frazzled Productions Ltd is the Application Provider under that
        agreement.
      </p>

      <h2>Purchases, subscriptions and refunds</h2>
      <ul>
        <li>
          The App Store shows current local pricing and trial details before you
          confirm any purchase or subscription.
        </li>
        <li>
          Apple processes all payments and renewals through your Apple Account.
          You can manage or cancel a subscription at any time in your iOS
          Apple Account settings.
        </li>
        <li>
          To restore a purchase on a new device, use{" "}
          <strong>Restore purchases</strong> in Koinori&apos;s Settings while
          signed in to the same Apple Account.
        </li>
        <li>
          To request a refund, use Apple&apos;s{" "}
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

      <h2>Optional AI tutor</h2>
      <p>
        The AI tutor is an optional study aid that is off until you turn it on
        in the app. Automated language feedback is designed for practice and can
        occasionally contain mistakes; check important translations or usage
        against authoritative references. Daily usage allowances apply to cloud
        tutor sessions to keep the service reliable for everyone.
      </p>

      <h2>Your data</h2>
      <p>
        How Koinori handles your data is set out in the{" "}
        <Link href="/koinori/privacy">Koinori privacy policy</Link> and at{" "}
        <a
          href="https://koinori.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
        >
          koinori.com/privacy
        </a>
        .
      </p>

      <h2>Help</h2>
      <p>
        See <Link href="/koinori/support">Koinori support</Link>, or email{" "}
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
