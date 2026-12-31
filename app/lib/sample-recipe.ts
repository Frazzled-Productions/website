// Single source of truth for /roast-conductor/sample-recipe (#79).
// Both the visible recipe page and the embedded schema.org Recipe JSON-LD derive from this
// definition so heading, yield, times, ingredients and method steps cannot drift apart.

interface SampleRecipeDefinition {
  readonly pageURL: string;
  readonly name: string;
  readonly description: string;
  readonly authorName: string;
  readonly yield: string;
  readonly prepMinutes: number;
  readonly cookMinutes: number;
  readonly category: string;
  readonly cuisine: string;
  readonly ingredients: readonly string[];
  readonly method: readonly string[];
}

export const SAMPLE_RECIPE: SampleRecipeDefinition = {
  pageURL: "https://frazzledproductions.com/roast-conductor/sample-recipe",
  name: "Crisp roast potatoes",
  description:
    "A sample recipe from Frazzled Productions for trying recipe links in Roast Conductor.",
  authorName: "Frazzled Productions",
  yield: "Serves 4",
  prepMinutes: 15,
  cookMinutes: 60,
  category: "Side dish",
  cuisine: "British",
  ingredients: [
    "1.2kg floury potatoes",
    "5 tbsp vegetable oil or beef dripping",
    "1 tbsp semolina or plain flour",
    "Sea salt",
  ],
  method: [
    "Heat the oven to 220°C (200°C fan, gas 7).",
    "Peel the potatoes and cut them into even pieces about the size of an egg.",
    "Put the potatoes in a large pan of cold salted water, bring to the boil and parboil for 8 to 10 minutes, until the edges are soft.",
    "Meanwhile, pour the oil into a large roasting tin and heat it in the oven for 10 minutes.",
    "Drain the potatoes and leave them in the colander for 2 minutes to dry. Shake the colander to rough up the edges, then sprinkle over the semolina.",
    "Carefully tip the potatoes into the hot oil and turn them to coat. Roast at 220°C (200°C fan, gas 7) for 45 to 50 minutes, turning halfway, until golden and crisp.",
    "Leave to stand for 2 minutes, season with sea salt and serve hot.",
  ],
};

/** Formats a positive whole number of minutes as an ISO 8601 duration (e.g. 75 -> "PT1H15M"). */
export function formatIsoDuration(totalMinutes: number): string {
  if (!Number.isInteger(totalMinutes) || totalMinutes <= 0) {
    throw new RangeError(`Expected a positive integer number of minutes, got ${totalMinutes}`);
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const hPart = hours > 0 ? `${hours}H` : "";
  const mPart = minutes > 0 ? `${minutes}M` : "";
  return `PT${hPart}${mPart}`;
}

/** Formats a positive whole number of minutes in plain English (e.g. 60 -> "1 hour"). */
export function formatHumanDuration(totalMinutes: number): string {
  if (!Number.isInteger(totalMinutes) || totalMinutes <= 0) {
    throw new RangeError(`Expected a positive integer number of minutes, got ${totalMinutes}`);
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (minutes > 0) parts.push(`${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
  return parts.join(" ");
}

/** Formats the visible yield and timing summary from the same durations as the JSON-LD. */
export function formatRecipeSummary(recipe: SampleRecipeDefinition): string {
  return `${recipe.yield}. Preparation ${formatHumanDuration(recipe.prepMinutes)}, cooking about ${formatHumanDuration(recipe.cookMinutes)}.`;
}

/** Builds the schema.org Recipe JSON-LD object from the shared recipe definition. */
export function buildSampleRecipeJsonLd(recipe: SampleRecipeDefinition) {
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.name,
    description: recipe.description,
    url: recipe.pageURL,
    author: { "@type": "Organization", name: recipe.authorName },
    recipeYield: recipe.yield,
    prepTime: formatIsoDuration(recipe.prepMinutes),
    cookTime: formatIsoDuration(recipe.cookMinutes),
    totalTime: formatIsoDuration(recipe.prepMinutes + recipe.cookMinutes),
    recipeCategory: recipe.category,
    recipeCuisine: recipe.cuisine,
    recipeIngredient: [...recipe.ingredients],
    recipeInstructions: recipe.method.map((text, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      text,
    })),
  };
}
