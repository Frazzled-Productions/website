import type { Metadata } from "next";
import Link from "next/link";
import { AppGuidesList } from "../components/AppGuidesList";
import { FeatureGrid, IncludedLedger, KitCallout, ToolCallout } from "../components/ResourceKit";
import { kitchen } from "../lib/affiliate-resources";
import { serialiseJsonLd } from "../lib/json-ld";

const description =
  "Tell Roast Conductor when you want to eat and it works backwards to time your Sunday roast. Available on iPhone and iPad.";

export const metadata: Metadata = {
  title: "Roast Conductor",
  description,
  alternates: { canonical: "/roast-conductor" },
  openGraph: {
    title: "Roast Conductor | Frazzled Productions",
    description,
    url: "/roast-conductor",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Roast Conductor",
    operatingSystem: "iOS, iPadOS, watchOS",
    applicationCategory: "FoodAndDrinkApplication",
    url: "https://frazzledproductions.com/roast-conductor",
    downloadUrl: "https://apps.apple.com/app/id6821368790",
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
        name: "Roast Conductor",
        item: "https://frazzledproductions.com/roast-conductor",
      },
    ],
  },
];

const features = [
  {
    title: "When do I start?",
    body: "Tell it what you’re cooking and how much the joint weighs. It’ll work out when to put the oven on, even if you’ve got jobs to do the day before.",
  },
  {
    title: "Only got one oven?",
    body: "If two dishes need different temperatures at the same time, you’ll get a suggestion. You could put the Yorkshires in while the beef rests, for instance.",
  },
  {
    title: "Hear the timer",
    body: "Alarms sound even when your phone’s on silent or in Focus. A glance at the Lock Screen tells you what’s next.",
  },
  {
    title: "Lunch is running late",
    body: "If the joint needs another ten minutes, add them. The jobs you haven’t started yet move back too.",
  },
  {
    title: "The big dinners",
    body: "There are menus for Christmas dinner, Easter lunch and even Burns Night. In the US you’ll find a Thanksgiving menu with temperatures in °F and weights in pounds.",
  },
  {
    title: "Before and after",
    body: "Get a reminder to take the turkey out of the freezer days ahead. After dinner, there’s a nudge to put the leftovers away.",
  },
  {
    title: "Who’s doing the veg?",
    body: "Send the plan to whoever’s helping, or print it out and stick it on the fridge.",
  },
  {
    title: "Hands full?",
    body: "Ask Siri what’s next. You can also follow the plan on your iPad or check the current job on your Apple Watch.",
  },
];

const free = [
  "As many menus as you like, with up to four dishes each",
  "A cooking plan you can adjust if you’re running late, with help sorting out oven clashes",
  "Cook mode alarms and the Live Activity",
  "Home and Lock Screen widgets, Siri and Shortcuts on iPhone and iPad",
  "Starters and puddings, each served on time",
  "Cooking tips and reminders for jobs you can do the day before",
  "Sharing the plan as a picture, PDF or text",
  "The Christmas and Easter themes",
];

const unlock = [
  "Unlimited dishes, for a full Christmas dinner or Thanksgiving",
  "Import a recipe from a link or paste the method. Your device reads it and you check the steps.",
  "Add your own dishes",
  "Up to three ovens, each with its own name",
  "The air fryer and microwave, planned alongside the oven",
  "Reverse sear and slow roast",
  "Make-ahead sides, started the day before",
  "Move dishes between courses, set serving times and share out the jobs",
  "Cooking for any number of guests, and a shopping list from your recipes",
  "Check the countdown and tick off jobs on your Apple Watch",
];

export default function RoastConductorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serialiseJsonLd(jsonLd) }}
      />

      <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start mb-12">
        <div>
          <p
            className="text-xs font-bold tracking-widest uppercase mb-3"
            style={{ color: "var(--accent)" }}
          >
            Sunday kitchen planner · iPhone, iPad &amp; Apple Watch
          </p>
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.03] tracking-tight mb-5"
            style={{ fontFamily: "var(--display)", color: "var(--text)" }}
          >
            Roast Conductor
          </h1>
          <p
            className="text-lg md:text-xl leading-relaxed mb-7"
            style={{ color: "var(--text-muted)" }}
          >
            If you want lunch at two, what time does the beef go in? Roast Conductor
            works backwards from when you want to eat and tells you when to start each dish.
            It runs on iPhone and iPad.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://apps.apple.com/app/id6821368790"
              className="store-link font-bold"
            >
              On the App Store
            </a>
          </div>
        </div>

        <figure className="timeline p-5 sm:p-6">
          <figcaption>Sunday lunch · Serve at 14:00</figcaption>
          <ol>
            <li><strong>13:00</strong><span>Oven · Roast potatoes</span></li>
            <li><strong>13:35</strong><span>Rest · Beef</span></li>
            <li><strong>13:40</strong><span>Air fryer · Parsnips</span></li>
            <li><strong>13:50</strong><span>Hob · Gravy</span></li>
            <li><strong>13:57</strong><span>Microwave · Peas</span></li>
          </ol>
        </figure>
      </section>

      <div className="utility-band mb-14">
        <KitCallout kit={kitchen} tile />
        <ToolCallout
          heading="Try the Sunday roast timing calculator"
          summary="Choose your joint, weight, sides and serving time to build a backwards timetable and spot oven clashes in your browser."
          href="/roast-conductor/calculator"
          cta="Open timing calculator"
          pillClass="rc-pill"
          tile
        />
      </div>

      <FeatureGrid features={features} variant="numbered" />

      <div className="rc-prose">
        <h2>What’s included</h2>
        <IncludedLedger
          freeHeading="Free"
          freeLead="Free, with every built-in dish and cut of meat:"
          freeItems={free}
          unlockHeading="One-time unlock · £4.99 ($4.99)"
          unlockLead="A single £4.99 purchase ($4.99 in the US) adds:"
          unlockItems={unlock}
        />
        <p>There’s no subscription. You don’t need an account and you won’t see adverts.</p>
        <p>
          Timings are estimates based on UK guidance, or USDA guidance in the US.
          The app reminds you to check that the meat is cooked through.
        </p>
        <p>
          Roast Conductor needs an iPhone or iPad with iOS or iPadOS 26.1 or later.
          The Apple Watch app works with your iPhone. See our{" "}
          <Link href="/roast-conductor/support">support page</Link>,{" "}
          <Link href="/roast-conductor/privacy">privacy policy</Link> and{" "}
          <Link href="/roast-conductor/terms">terms of use</Link>.
        </p>
      </div>

      <AppGuidesList app="roast-conductor" />
    </>
  );
}
