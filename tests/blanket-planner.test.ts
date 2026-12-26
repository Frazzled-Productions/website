// Unit tests for the temperature blanket palette planner pure logic and page rendering.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  CLIMATE_PRESETS,
  MAX_BAND_COUNT,
  MIN_BAND_COUNT,
  YARN_SPECTRUM,
  buildBlanketPlan,
  buildPaletteBands,
  celsiusToFahrenheit,
  clampBandCount,
  matchBandForTemp,
  selectSwatches,
  type ClimatePresetId,
  type TemperatureUnit,
} from "../app/lib/blanket-planner.ts";
import { renderTsxModule } from "./render-tsx.ts";

const pagePath = fileURLToPath(
  new URL("../app/loop-year/planner/page.tsx", import.meta.url),
);
const clientPath = fileURLToPath(
  new URL("../app/loop-year/planner/BlanketPlanner.tsx", import.meta.url),
);
const productPagePath = fileURLToPath(
  new URL("../app/loop-year/page.tsx", import.meta.url),
);
const layoutPath = fileURLToPath(
  new URL("../app/loop-year/layout.tsx", import.meta.url),
);
const globalsCssPath = fileURLToPath(
  new URL("../app/globals.css", import.meta.url),
);

test("YARN_SPECTRUM has all 12 Loop Year colours matching app/globals.css", () => {
  assert.equal(YARN_SPECTRUM.length, 12);
  const css = readFileSync(globalsCssPath, "utf8");
  for (const swatch of YARN_SPECTRUM) {
    assert.ok(css.includes(swatch.hex), `globals.css should contain ${swatch.hex}`);
  }
});

test("clampBandCount and selectSwatches keep 8 to 12 unique colours anchored on both ends", () => {
  assert.equal(clampBandCount(3), MIN_BAND_COUNT);
  assert.equal(clampBandCount(20), MAX_BAND_COUNT);
  assert.equal(clampBandCount(Number.NaN), MAX_BAND_COUNT);

  for (let count = MIN_BAND_COUNT; count <= MAX_BAND_COUNT; count++) {
    const swatches = selectSwatches(count);
    assert.equal(swatches.length, count);
    assert.equal(swatches[0].id, "deep-navy");
    assert.equal(swatches[swatches.length - 1].id, "berry");
    assert.equal(new Set(swatches.map((s) => s.hex)).size, count);
  }
});

test("UK mild 12-band °C palette matches the 2°C steps from Below 2°C to 22°C or above", () => {
  const { bands, stepSize } = buildPaletteBands("C", "uk-mild", 12);
  assert.equal(stepSize, 2);
  assert.equal(bands.length, 12);
  assert.equal(bands[0].rangeLabel, "Below 2°C");
  assert.equal(bands[1].rangeLabel, "2 to under 4°C");
  assert.equal(bands[10].rangeLabel, "20 to under 22°C");
  assert.equal(bands[11].rangeLabel, "22°C or above");
});

test("every palette partitions all temperatures contiguously with open ends and no gaps", () => {
  const units: TemperatureUnit[] = ["C", "F"];
  const presets: ClimatePresetId[] = ["uk-mild", "cold-winter", "warm-summer"];

  for (const unit of units) {
    for (const preset of presets) {
      for (let count = MIN_BAND_COUNT; count <= MAX_BAND_COUNT; count++) {
        const { bands } = buildPaletteBands(unit, preset, count);
        assert.equal(bands.length, count);
        assert.equal(bands[0].minTemp, null);
        assert.equal(bands[bands.length - 1].maxTemp, null);

        for (let i = 1; i < bands.length; i++) {
          assert.equal(bands[i].minTemp, bands[i - 1].maxTemp);
        }

        // Every integer temperature from -35 to 125 maps to exactly one band.
        for (let temp = -35; temp <= 125; temp++) {
          const matched = matchBandForTemp(bands, temp);
          const matches = bands.filter(
            (b) => (b.minTemp === null || temp >= b.minTemp) && (b.maxTemp === null || temp < b.maxTemp),
          );
          assert.equal(matches.length, 1, `temp ${temp} matched ${matches.length} bands`);
          assert.equal(matched.index, matches[0].index);
        }
      }
    }
  }
});

test("buildBlanketPlan generates a valid 30-day sample strip across all presets and units", () => {
  assert.equal(celsiusToFahrenheit(0), 32);
  assert.equal(celsiusToFahrenheit(20), 68);

  for (const preset of CLIMATE_PRESETS) {
    assert.equal(preset.sampleDailyHighsC.length, 30);

    for (const unit of ["C", "F"] as const) {
      const plan = buildBlanketPlan(unit, preset.id, 10);
      assert.equal(plan.strip.length, 30);
      assert.equal(plan.bands.length, 10);
      assert.equal(
        plan.bandCounts.reduce((sum, n) => sum + n, 0),
        30,
      );
      assert.ok(plan.usedBandCount >= 3, `${preset.id} (${unit}) should use multiple colours`);
      assert.ok(plan.colourChanges > 0);
      assert.ok(plan.coldestDay.temp <= plan.warmestDay.temp);
      assert.equal(plan.strip[0].day, 1);
      assert.equal(plan.strip[29].day, 30);
      assert.ok(plan.strip[0].tempLabel.endsWith(`°${unit}`));
    }
  }
});

test("/loop-year/planner page renders yarn swatch bar, 30-day strip and App Store CTA", () => {
  const { html, exports } = renderTsxModule(pagePath);

  assert.ok(exports.metadata, "page exports metadata");
  assert.match(html, /<h1[^>]*>Temperature blanket palette planner<\/h1>/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /°C \(Celsius\)/);
  assert.match(html, /°F \(Fahrenheit\)/);
  assert.match(html, /UK mild/);
  assert.match(html, /Cold winter/);
  assert.match(html, /Warm summer/);
  assert.match(html, /12-band yarn spectrum/);
  assert.match(html, /Sample 30-day blanket strip/);
  assert.match(html, /Day 1<\/span>/);
  assert.match(html, /Day 30<\/span>/);
  for (const swatch of YARN_SPECTRUM) {
    assert.ok(html.includes(swatch.hex), `rendered planner should include ${swatch.hex}`);
  }
  assert.match(html, /https:\/\/apps\.apple\.com\/app\/id6821422004/);
  assert.match(html, /£7\.99/);
  assert.match(html, /£19\.99/);
  assert.doesNotMatch(html, /\u2014/, "rendered HTML must not contain em dashes");
});

test("Loop Year pages link to /loop-year/planner and contain no em dashes", () => {
  const productSource = readFileSync(productPagePath, "utf8");
  const layoutSource = readFileSync(layoutPath, "utf8");
  const pageSource = readFileSync(pagePath, "utf8");
  const clientSource = readFileSync(clientPath, "utf8");

  assert.match(productSource, /href="\/loop-year\/planner"/);
  assert.match(layoutSource, /href="\/loop-year\/planner"/);
  assert.doesNotMatch(pageSource, /\u2014/);
  assert.doesNotMatch(clientSource, /\u2014/);
});

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const srgb = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = Math.max(relativeLuminance(hexA), relativeLuminance(hexB));
  const l2 = Math.min(relativeLuminance(hexA), relativeLuminance(hexB));
  return (l1 + 0.05) / (l2 + 0.05);
}

test("regression: blanket strip keeps native button semantics inside list items and WCAG AA >= 4.5:1 contrast without dimming actionable text", () => {
  const { html } = renderTsxModule(pagePath);
  const clientSource = readFileSync(clientPath, "utf8");
  const css = readFileSync(globalsCssPath, "utf8");

  // Native list + listitem wrapping native <button> (never role="listitem" on a <button>).
  assert.match(html, /<ol[^>]*aria-label="30 sample blanket rows"/);
  assert.match(html, /<li[^>]*><button[^>]*type="button"[^>]*class="ly-strip-row"/);
  assert.doesNotMatch(html, /<button[^>]*role="listitem"/);
  assert.doesNotMatch(clientSource, /role="listitem"/);

  // Every yarn swatch foreground/background pair must meet WCAG AA >= 4.5:1.
  for (const swatch of YARN_SPECTRUM) {
    const ratio = contrastRatio(swatch.hex, swatch.textHex);
    assert.ok(
      ratio >= 4.5,
      `${swatch.name} (${swatch.hex} / ${swatch.textHex}) contrast ${ratio.toFixed(2)} is below 4.5:1`,
    );
  }

  // Actionable blanket rows and swatch buttons must not dim text with low opacity.
  assert.doesNotMatch(css, /\.ly-strip-row\[data-dimmed="true"\]\s*\{[^}]*opacity\s*:\s*0\./);
  assert.doesNotMatch(clientSource, /opacity\s*:\s*selectedBand/);
});
