import type { Metadata } from "next";
import Link from "next/link";
import { AppGuidesList } from "../components/AppGuidesList";
import { KitCallout } from "../components/ResourceKit";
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
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <h1
          className="text-4xl md:text-5xl font-bold"
          style={{ fontFamily: "var(--display)", color: "var(--text)" }}
        >
          Roast Conductor
        </h1>
        <a
          href="https://apps.apple.com/app/id6821368790"
          className="store-link font-bold"
        >
          On the App Store
        </a>
        <Link
          href={kitchen.path}
          className="rc-pill font-bold"
          style={{ color: "var(--accent)", borderColor: "var(--accent)" }}
        >
          {kitchen.navLabel}
        </Link>
      </div>
      <p
        className="text-lg md:text-xl leading-relaxed mb-12"
        style={{ color: "var(--text-muted)" }}
      >
        If you want lunch at two, what time does the beef go in? Roast Conductor
        works backwards from when you want to eat and tells you when to start each dish.
        It runs on iPhone and iPad.
      </p>

      <figure className="timeline project-card mb-10 p-6">
        <figcaption>Sunday lunch · Serve at 14:00</figcaption>
        <ol>
          <li>13:00 · Oven · Roast potatoes</li>
          <li>13:35 · Rest · Beef</li>
          <li>13:40 · Air fryer · Parsnips</li>
          <li>13:50 · Hob · Gravy</li>
          <li>13:57 · Microwave · Peas</li>
        </ol>
      </figure>

      <KitCallout kit={kitchen} />

      <div className="project-card p-6 mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            className="text-lg font-bold mb-1"
            style={{ fontFamily: "var(--display)", color: "var(--text)" }}
          >
            Try the Sunday roast timing calculator
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Choose your joint, weight, sides and serving time to build a backwards timetable and spot oven clashes in your browser.
          </p>
        </div>
        <Link
          href="/roast-conductor/calculator"
          className="rc-pill font-bold shrink-0"
          style={{ color: "var(--accent)", borderColor: "var(--accent)" }}
        >
          Open timing calculator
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
        <p>Free, with every built-in dish and cut of meat:</p>
        <ul>
          {free.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>A single £4.99 purchase ($4.99 in the US) adds:</p>
        <ul>
          {unlock.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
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
