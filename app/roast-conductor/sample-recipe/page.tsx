import type { Metadata } from "next";
import Link from "next/link";
import { serialiseJsonLd } from "../../lib/json-ld";
import {
  SAMPLE_RECIPE,
  buildSampleRecipeJsonLd,
  formatRecipeSummary,
} from "../../lib/sample-recipe";

// A recipe we wrote ourselves, so App Review and testers can try Roast Conductor's
// "From a link" import against a stable page we control. The visible heading, summary,
// ingredients, method and schema.org JSON-LD are all built from SAMPLE_RECIPE, so
// they cannot drift apart.

const jsonLd = buildSampleRecipeJsonLd(SAMPLE_RECIPE);

export const metadata: Metadata = {
  title: { absolute: "Sample recipe: crisp roast potatoes | Roast Conductor" },
  description:
    "A sample recipe for trying recipe links in Roast Conductor: crisp roast potatoes, serves 4.",
  alternates: { canonical: "/roast-conductor/sample-recipe" },
  openGraph: {
    title: "Sample recipe: crisp roast potatoes | Roast Conductor",
    description:
      "A sample recipe for trying recipe links in Roast Conductor: crisp roast potatoes, serves 4.",
    url: "/roast-conductor/sample-recipe",
  },
};

export default function RoastConductorSampleRecipePage() {
  return (
    <article className="rc-prose">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serialiseJsonLd(jsonLd),
        }}
      />
      <p
        className="text-xs tracking-widest uppercase mb-3"
        style={{ fontFamily: "var(--body)", color: "var(--accent)" }}
      >
        Sample recipe
      </p>
      <h1
        className="text-4xl md:text-5xl font-bold mb-6"
        style={{ fontFamily: "var(--display)", color: "var(--text)" }}
      >
        {SAMPLE_RECIPE.name}
      </h1>
      <p className="text-lg">
        This is a sample recipe for trying recipe links in{" "}
        <Link href="/roast-conductor">Roast Conductor</Link>. Copy this page&apos;s
        address, then in the app add a dish and choose{" "}
        <strong>From a link</strong>. Roast Conductor reads the method,
        turns it into timed steps for you to check, and fits them into your plan.
      </p>
      <p>{formatRecipeSummary(SAMPLE_RECIPE)}</p>

      <h2>Ingredients</h2>
      <ul>
        {SAMPLE_RECIPE.ingredients.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>Method</h2>
      <ol>
        {SAMPLE_RECIPE.method.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <p>
        Ovens vary, so check the potatoes towards the end of the roasting time and
        give them a few minutes more if they need it.
      </p>
    </article>
  );
}
