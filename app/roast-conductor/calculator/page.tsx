import type { Metadata } from "next";
import Link from "next/link";
import { serialiseJsonLd } from "../../lib/json-ld";
import { RoastCalculator } from "./RoastCalculator";

const PAGE_URL = "https://frazzledproductions.com/roast-conductor/calculator";
const APP_STORE_URL = "https://apps.apple.com/app/id6821368790";

export const metadata: Metadata = {
  title: { absolute: "Sunday Roast Timing Calculator | Roast Conductor" },
  description:
    "Work backwards from your serving time to plan roast beef, chicken, lamb, pork or nut roast with potatoes, Yorkshires, veg and gravy, and spot oven temperature clashes.",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Sunday Roast Timing Calculator | Roast Conductor",
    description:
      "Work backwards from your serving time to plan roast beef, chicken, lamb, pork or nut roast with potatoes, Yorkshires, veg and gravy, and spot oven temperature clashes.",
    url: "/roast-conductor/calculator",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Sunday Roast Timing Calculator",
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
        name: "Roast Conductor",
        item: "https://frazzledproductions.com/roast-conductor",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Sunday Roast Timing Calculator",
        item: PAGE_URL,
      },
    ],
  },
];

export default function RoastConductorCalculatorPage() {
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
        Free kitchen tool
      </p>
      <h1
        className="text-4xl md:text-5xl font-bold mb-4"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        Sunday roast timing calculator
      </h1>
      <p
        className="text-lg leading-relaxed mb-10"
        style={{ color: "var(--text-muted)" }}
      >
        Pick your main joint, its weight, your sides and the time you want to sit down.
        The calculator works backwards to give you every prep, oven, hob and resting step,
        and flags any moment two dishes want different oven temperatures.
      </p>

      <RoastCalculator />

      <section className="rc-tool-panel p-6 md:p-8 mt-12">
        <h2
          className="text-2xl font-bold mb-3"
          style={{ fontFamily: "var(--display)", color: "var(--text)" }}
        >
          Want alarms and multi-oven planning on your iPhone?
        </h2>
        <p className="leading-relaxed mb-4" style={{ color: "var(--text-muted)" }}>
          Roast Conductor plans full menus backwards on iPhone and iPad, sounds cook-mode alarms
          even when your phone is on silent or in Focus, and shows the next job on your Lock Screen
          and Apple Watch. If the joint needs another ten minutes, push dinner back and every
          remaining step moves with it.
        </p>
        <p className="leading-relaxed mb-6" style={{ color: "var(--text-muted)" }}>
          Menus of up to four dishes are free. A single £4.99 purchase ($4.99 in the US) unlocks
          unlimited dishes, up to three ovens, air fryer and microwave planning, recipe link import
          and Apple Watch support, with no subscription.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <a href={APP_STORE_URL} className="store-link font-bold">
            Get Roast Conductor on the App Store
          </a>
          <Link href="/roast-conductor" className="rc-nav-link text-sm font-semibold underline">
            See everything Roast Conductor does
          </Link>
        </div>
      </section>
    </>
  );
}
