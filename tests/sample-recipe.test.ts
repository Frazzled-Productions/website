// Verification and seeded invariant tests for /roast-conductor/sample-recipe (#79).
// Ensures the visible page and embedded schema.org JSON-LD derive from one pure definition
// so heading, yield, times, ingredients and steps cannot drift apart.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  SAMPLE_RECIPE,
  buildSampleRecipeJsonLd,
  formatHumanDuration,
  formatIsoDuration,
  formatRecipeSummary,
} from '../app/lib/sample-recipe.ts';
import { checkProperty } from './property.ts';

const pageSource = readFileSync(
  new URL('../app/roast-conductor/sample-recipe/page.tsx', import.meta.url),
  'utf8',
);

test('sample-recipe JSON-LD matches Roast Conductor plain-object-howto-steps.html fixture contract', () => {
  const jsonLd = buildSampleRecipeJsonLd(SAMPLE_RECIPE);
  assert.deepEqual(jsonLd, {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: 'Crisp roast potatoes',
    description:
      'A sample recipe from Frazzled Productions for trying recipe links in Roast Conductor.',
    url: 'https://frazzledproductions.com/roast-conductor/sample-recipe',
    author: { '@type': 'Organization', name: 'Frazzled Productions' },
    recipeYield: 'Serves 4',
    prepTime: 'PT15M',
    cookTime: 'PT1H',
    totalTime: 'PT1H15M',
    recipeCategory: 'Side dish',
    recipeCuisine: 'British',
    recipeIngredient: [
      '1.2kg floury potatoes',
      '5 tbsp vegetable oil or beef dripping',
      '1 tbsp semolina or plain flour',
      'Sea salt',
    ],
    recipeInstructions: SAMPLE_RECIPE.method.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      text,
    })),
  });
  assert.equal(formatRecipeSummary(SAMPLE_RECIPE), 'Serves 4. Preparation 15 minutes, cooking about 1 hour.');
});

test('sample-recipe page renders heading, summary and JSON-LD from SAMPLE_RECIPE with "From a link"', () => {
  assert.match(pageSource, /SAMPLE_RECIPE\.name/);
  assert.match(pageSource, /formatRecipeSummary\(SAMPLE_RECIPE\)/);
  assert.match(pageSource, /buildSampleRecipeJsonLd\(SAMPLE_RECIPE\)/);
  assert.match(pageSource, /<strong>From a link<\/strong>/);
  assert.doesNotMatch(pageSource, /From a recipe link/i);
  assert.doesNotMatch(pageSource, /PT15M|PT1H/);
  assert.doesNotMatch(pageSource, /Preparation 15 minutes/);
});

test('property: ISO and human duration formatters obey round-trip and pluralisation invariants', () => {
  checkProperty(
    { iterations: 250, seed: 792026 },
    (rng) => ({ prepMinutes: rng.int(1, 360), cookMinutes: rng.int(1, 360) }),
    ({ prepMinutes, cookMinutes }) => {
      for (const mins of [prepMinutes, cookMinutes, prepMinutes + cookMinutes]) {
        const iso = formatIsoDuration(mins);
        const match = /^PT(?:(\d+)H)?(?:(\d+)M)?$/.exec(iso);
        assert.ok(match, `invalid ISO duration ${iso} for ${mins}`);
        const parsedHours = match[1] ? Number(match[1]) : 0;
        const parsedMinutes = match[2] ? Number(match[2]) : 0;
        assert.equal(parsedHours * 60 + parsedMinutes, mins);

        const human = formatHumanDuration(mins);
        if (mins === 1) assert.equal(human, '1 minute');
        if (mins === 60) assert.equal(human, '1 hour');
        if (mins % 60 === 0 && mins > 60) assert.equal(human, `${mins / 60} hours`);
        assert.doesNotMatch(human, /\b1 (hours|minutes)\b/);
        assert.doesNotMatch(human, /\b0 (hour|hours|minute|minutes)\b/);
      }

      const jsonLd = buildSampleRecipeJsonLd({
        ...SAMPLE_RECIPE,
        prepMinutes,
        cookMinutes,
      });
      assert.equal(jsonLd.prepTime, formatIsoDuration(prepMinutes));
      assert.equal(jsonLd.cookTime, formatIsoDuration(cookMinutes));
      assert.equal(jsonLd.totalTime, formatIsoDuration(prepMinutes + cookMinutes));
      const summary = formatRecipeSummary({
        ...SAMPLE_RECIPE,
        prepMinutes,
        cookMinutes,
      });
      assert.ok(summary.includes(formatHumanDuration(prepMinutes)));
      assert.ok(summary.includes(formatHumanDuration(cookMinutes)));
    },
  );
});
