import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Roast Conductor terms of use",
  description:
    "The terms for the Roast Conductor app: Apple's standard licence, and what the cooking times are: planning estimates, so always check food is cooked using the checks shown.",
  alternates: { canonical: "/roast-conductor/terms" },
  openGraph: {
    title: "Roast Conductor terms of use | Frazzled Productions",
    description:
      "The terms for the Roast Conductor app: Apple's standard licence, and what the cooking times are: planning estimates.",
    url: "/roast-conductor/terms",
  },
};

// Roast Conductor has no custom licence agreement: the App Store's standard one applies (Apple
// "Licensed Application End User License Agreement"), and the app's paywall links to it
// (roast-conductor AppLinks.termsOfUse). This page restates that and adds one plain-English
// clause on cooking times, approved by Fraser on 14 Dec 2026 (website #114). Do not add other
// legal terms here without Fraser's sign-off.

const contactEmail = "hello@frazzledproductions.com";
const appleEula = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

export default function RoastConductorTermsPage() {
  return (
    <article className="rc-prose">
      <h1
        className="text-4xl md:text-5xl font-bold mb-4"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        Roast Conductor terms of use
      </h1>
      <p>Effective 15 December 2026</p>

      <p className="text-lg">
        <strong>In short:</strong> Roast Conductor is licensed to you under
        Apple&apos;s standard licence agreement for App Store apps. Its cooking
        times are planning estimates: always check your food is cooked, using
        the checks the app shows. This page explains those points in plain
        English; it does not replace Apple&apos;s agreement.
      </p>

      <h2>Who we are</h2>
      <p>
        Roast Conductor is made by Frazzled Productions Ltd, a company registered
        in England and Wales (company number 17258540), registered office 71-75
        Shelton Street, Covent Garden, London, WC2H 9JQ. Contact us at{" "}
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
      </p>

      <h2>Your licence</h2>
      <p>
        Your use of Roast Conductor is covered by Apple&apos;s{" "}
        <a href={appleEula} target="_blank" rel="noopener noreferrer">
          Licensed Application End User License Agreement
        </a>
        , which applies to apps on the App Store that do not have their own.
        Frazzled Productions Ltd is the Application Provider under that
        agreement.
      </p>

      <h2>Cooking times and food safety</h2>
      <p>
        The times Roast Conductor gives are planning estimates. Ovens, joints and
        kitchens differ, so always check that food is cooked, using the checks
        the app shows for each dish, before you serve it. As far as the law
        allows, Frazzled Productions Ltd is not liable for food that is
        undercooked. Nothing here limits any liability that the law does not
        allow us to limit, or affects your statutory rights.
      </p>

      <h2>Your data</h2>
      <p>
        How the app handles your data is set out in the{" "}
        <Link href="/roast-conductor/privacy">Roast Conductor privacy policy</Link>.
      </p>

      <h2>Help</h2>
      <p>
        See <Link href="/roast-conductor/support">Roast Conductor support</Link>, or
        email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
      </p>

      <h2>Changes to these terms</h2>
      <p>
        If anything here changes, we will update this page and its effective
        date.
      </p>
    </article>
  );
}
