// Unit tests for the Sunday roast timing calculator pure logic and page rendering.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  MAIN_JOINTS,
  SIDES,
  calculateMainRoastMinutes,
  calculateRoastPlan,
  formatClockMinute,
  formatDuration,
  parseServeTime,
  type MainJointId,
} from "../app/lib/roast-calculator.ts";
import { renderTsxModule } from "./render-tsx.ts";

const pagePath = fileURLToPath(
  new URL("../app/roast-conductor/calculator/page.tsx", import.meta.url),
);
const clientPath = fileURLToPath(
  new URL("../app/roast-conductor/calculator/RoastCalculator.tsx", import.meta.url),
);
const productPagePath = fileURLToPath(
  new URL("../app/roast-conductor/page.tsx", import.meta.url),
);
const layoutPath = fileURLToPath(
  new URL("../app/roast-conductor/layout.tsx", import.meta.url),
);

test("parseServeTime parses valid 24-hour times and falls back to 14:00 on invalid input", () => {
  assert.equal(parseServeTime("14:00"), 840);
  assert.equal(parseServeTime("00:00"), 0);
  assert.equal(parseServeTime("23:59"), 1439);
  assert.equal(parseServeTime("9:30"), 570);
  assert.equal(parseServeTime("25:00"), 840);
  assert.equal(parseServeTime("not-a-time"), 840);
});

test("formatClockMinute wraps negative minutes onto the previous day cleanly", () => {
  assert.deepEqual(formatClockMinute(840), { label: "14:00", previousDay: false });
  assert.deepEqual(formatClockMinute(-30), { label: "23:30", previousDay: true });
  assert.deepEqual(formatClockMinute(0), { label: "00:00", previousDay: false });
});

test("formatDuration formats minutes in plain UK style", () => {
  assert.equal(formatDuration(45), "45 min");
  assert.equal(formatDuration(60), "1 h");
  assert.equal(formatDuration(110), "1 h 50 min");
});

test("calculateMainRoastMinutes matches UK guidance for beef, lamb, chicken, pork and nut roast", () => {
  // Simply Beef & Lamb: 1.5 kg medium beef = 25/450*1500 + 25 = 108.33 -> 110 min (1 h 50 min)
  assert.equal(calculateMainRoastMinutes("beef", 1.5, "medium"), 110);
  assert.equal(calculateMainRoastMinutes("beef", 1.5, "rare"), 85);
  assert.equal(calculateMainRoastMinutes("beef", 1.5, "well-done"), 130);

  // Lamb: 2.0 kg medium = 25/450*2000 + 25 = 136.11 -> 135 min
  assert.equal(calculateMainRoastMinutes("lamb", 2.0, "medium"), 135);
  assert.equal(calculateMainRoastMinutes("lamb", 2.0, "well-done"), 165);

  // Chicken: 1.8 kg = 20/450*1800 + 20 = 100 min
  assert.equal(calculateMainRoastMinutes("chicken", 1.8), 100);

  // Pork: 1.8 kg = 35/450*1800 + 35 = 175 min
  assert.equal(calculateMainRoastMinutes("pork", 1.8), 175);

  // Nut roast: 1.0 kg = 35 + 15 = 50 min
  assert.equal(calculateMainRoastMinutes("nut-roast", 1.0), 50);

  // Clamps out-of-range weights safely
  assert.equal(
    calculateMainRoastMinutes("beef", 0.1, "medium"),
    calculateMainRoastMinutes("beef", 0.8, "medium"),
  );
  assert.equal(
    calculateMainRoastMinutes("nut-roast", 99, "well-done"),
    calculateMainRoastMinutes("nut-roast", 2.0, "well-done"),
  );
});

test("calculateRoastPlan produces a chronological backwards timeline ending at serveTime", () => {
  const plan = calculateRoastPlan({
    joint: "beef",
    weightKg: 1.5,
    doneness: "medium",
    sides: ["roast-potatoes", "yorkshire-puddings", "seasonal-veg", "gravy"],
    serveTime: "14:00",
  });

  assert.equal(plan.serveTimeLabel, "14:00");
  assert.equal(plan.roastMinutes, 110);
  assert.equal(plan.restMinutes, 25);

  // Steps must be sorted chronologically and finish with the serve step at 14:00.
  for (let i = 1; i < plan.steps.length; i++) {
    assert.ok(plan.steps[i].startMinute >= plan.steps[i - 1].startMinute);
  }
  const lastStep = plan.steps[plan.steps.length - 1];
  assert.equal(lastStep.id, "serve");
  assert.equal(lastStep.timeLabel, "14:00");

  // Preheat starts 20 minutes before the earliest oven job.
  const preheat = plan.steps.find((s) => s.id === "oven-preheat");
  const roast = plan.steps.find((s) => s.id === "main-roast");
  assert.ok(preheat && roast);
  assert.equal(preheat.startMinute, roast.startMinute - 20);
  assert.equal(preheat.tempFanC, 170);

  // Beef (170°C) + roast potatoes (190°C) + Yorkshires (200°C) overlap and trigger oven clashes.
  assert.ok(plan.clashes.length >= 2, "expected multiple oven temperature clashes");
  for (const clash of plan.clashes) {
    assert.ok(clash.overlapMinutes > 0);
    assert.notEqual(clash.firstTempFanC, clash.secondTempFanC);
    assert.ok(clash.suggestion.length > 20);
  }
  assert.equal(roast.isClash, true);
});

test("calculateRoastPlan reports zero clashes when no extra oven sides are chosen", () => {
  const plan = calculateRoastPlan({
    joint: "chicken",
    weightKg: 1.8,
    sides: ["seasonal-veg", "gravy"],
    serveTime: "13:30",
  });

  assert.equal(plan.clashes.length, 0);
  assert.ok(plan.steps.every((step) => !step.isClash));
  assert.equal(plan.serveTimeLabel, "13:30");
});

test("calculateRoastPlan works for every supported main joint and handles early-morning wrap", () => {
  for (const spec of MAIN_JOINTS) {
    const plan = calculateRoastPlan({
      joint: spec.id as MainJointId,
      weightKg: spec.defaultWeightKg,
      sides: SIDES.map((s) => s.id),
      serveTime: "00:30",
    });
    assert.equal(plan.serveTimeLabel, "00:30");
    assert.ok(plan.steps[0].previousDay, `${spec.id} should wrap onto the previous day`);
    assert.ok(plan.steps.some((s) => s.appliance === "rest"));
  }
});

test("/roast-conductor/calculator page renders interactive UI, timeline, clashes and App Store CTA", () => {
  const { html, exports } = renderTsxModule(pagePath);

  assert.ok(exports.metadata, "page exports metadata");
  assert.match(html, /<h1[^>]*>Sunday roast timing calculator<\/h1>/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /Roast beef/);
  assert.match(html, /Roast chicken/);
  assert.match(html, /Roast lamb/);
  assert.match(html, /Roast pork/);
  assert.match(html, /Nut roast/);
  assert.match(html, /Roast potatoes/);
  assert.match(html, /Yorkshire puddings/);
  assert.match(html, /Seasonal veg/);
  assert.match(html, /Gravy/);
  assert.match(html, /Oven clash/);
  assert.match(html, /Backwards timeline for 14:00/);
  assert.match(html, /data-appliance="oven"/);
  assert.match(html, /data-appliance="rest"/);
  assert.match(html, /data-appliance="hob"/);
  assert.match(html, /data-appliance="prep"/);
  assert.match(html, /https:\/\/apps\.apple\.com\/app\/id6821368790/);
  assert.match(html, /£4\.99/);
  assert.match(html, /\$4\.99/);
  assert.doesNotMatch(html, /\u2014/, "rendered HTML must not contain em dashes");
});

test("Roast Conductor pages link to /roast-conductor/calculator and contain no em dashes", () => {
  const productSource = readFileSync(productPagePath, "utf8");
  const layoutSource = readFileSync(layoutPath, "utf8");
  const pageSource = readFileSync(pagePath, "utf8");
  const clientSource = readFileSync(clientPath, "utf8");

  assert.match(productSource, /href="\/roast-conductor\/calculator"/);
  assert.match(layoutSource, /href="\/roast-conductor\/calculator"/);
  assert.doesNotMatch(pageSource, /\u2014/);
  assert.doesNotMatch(clientSource, /\u2014/);
});
