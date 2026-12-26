export type TemperatureUnit = "C" | "F";

export type ClimatePresetId = "uk-mild" | "cold-winter" | "warm-summer";

export type YarnSwatch = {
  id: string;
  name: string;
  hex: string;
  /** Accessible foreground text colour on top of `hex`. */
  textHex: "#FFFFFF" | "#14151B";
};

export type PaletteBand = {
  index: number;
  swatch: YarnSwatch;
  /** Inclusive lower bound, or null for the coldest open-ended band. */
  minTemp: number | null;
  /** Exclusive upper bound, or null for the warmest open-ended band. */
  maxTemp: number | null;
  rangeLabel: string;
  shortRangeLabel: string;
};

export type ClimatePreset = {
  id: ClimatePresetId;
  label: string;
  summary: string;
  sampleCaption: string;
  /** Lowest threshold (exclusive upper bound of band 0) in Celsius. */
  minThresholdC: number;
  /** Target highest threshold (inclusive lower bound of last band) in Celsius. */
  maxThresholdC: number;
  /** Lowest threshold (exclusive upper bound of band 0) in Fahrenheit. */
  minThresholdF: number;
  /** Target highest threshold (inclusive lower bound of last band) in Fahrenheit. */
  maxThresholdF: number;
  /** 30 deterministic sample daily high temperatures in Celsius. */
  sampleDailyHighsC: readonly number[];
};

export type BlanketStripRow = {
  day: number;
  temp: number;
  tempLabel: string;
  bandIndex: number;
  swatch: YarnSwatch;
  rangeLabel: string;
};

export type BlanketPlan = {
  unit: TemperatureUnit;
  preset: ClimatePreset;
  bandCount: number;
  stepSize: number;
  bands: PaletteBand[];
  strip: BlanketStripRow[];
  bandCounts: number[];
  usedBandCount: number;
  colourChanges: number;
  coldestDay: BlanketStripRow;
  warmestDay: BlanketStripRow;
};

/**
 * The 12-band Loop Year yarn spectrum from coldest to warmest.
 * Colour names are plain descriptions rather than any yarn brand's shade names.
 */
export const YARN_SPECTRUM: readonly YarnSwatch[] = [
  { id: "deep-navy", name: "Deep navy", hex: "#1F2A5C", textHex: "#FFFFFF" },
  { id: "royal-blue", name: "Royal blue", hex: "#2F4F9E", textHex: "#FFFFFF" },
  { id: "cornflower", name: "Cornflower", hex: "#6F92DB", textHex: "#14151B" },
  { id: "sky-blue", name: "Sky blue", hex: "#8FB8E8", textHex: "#14151B" },
  { id: "duck-egg", name: "Duck egg", hex: "#A9D8D0", textHex: "#14151B" },
  { id: "sage", name: "Sage", hex: "#8DBF8A", textHex: "#14151B" },
  { id: "leaf-green", name: "Leaf green", hex: "#5E9E4E", textHex: "#14151B" },
  { id: "primrose", name: "Primrose", hex: "#F2DC6B", textHex: "#14151B" },
  { id: "mustard", name: "Mustard", hex: "#E2B33C", textHex: "#14151B" },
  { id: "tangerine", name: "Tangerine", hex: "#E9853A", textHex: "#14151B" },
  { id: "poppy-red", name: "Poppy red", hex: "#CB4436", textHex: "#FFFFFF" },
  { id: "berry", name: "Berry", hex: "#9C2A4B", textHex: "#FFFFFF" },
] as const;

export const MIN_BAND_COUNT = 8;
export const MAX_BAND_COUNT = 12;

/**
 * Deterministic sub-selections from the 12-band spectrum for 8 to 12 colours.
 * Every selection keeps both endpoints (Deep navy and Berry) and matches the
 * Loop Year colour chart guide for 10, 11 and 12 bands.
 */
const BAND_INDICES: Record<number, readonly number[]> = {
  8: [0, 1, 3, 5, 7, 9, 10, 11],
  9: [0, 1, 3, 4, 6, 7, 9, 10, 11],
  10: [0, 1, 2, 4, 5, 6, 7, 9, 10, 11],
  11: [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11],
  12: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
};

export const CLIMATE_PRESETS: readonly ClimatePreset[] = [
  {
    id: "uk-mild",
    label: "UK mild",
    summary: "Mild winters, changeable springs and occasional warm spells across Britain and Ireland.",
    sampleCaption: "Sample 30-day spring-to-summer transition",
    minThresholdC: 2,
    maxThresholdC: 22,
    minThresholdF: 36,
    maxThresholdF: 72,
    sampleDailyHighsC: [
      6, 8, 7, 5, 9, 11, 13, 12, 10, 14,
      16, 15, 13, 11, 15, 18, 20, 19, 16, 14,
      12, 13, 17, 21, 23, 22, 18, 15, 14, 16,
    ],
  },
  {
    id: "cold-winter",
    label: "Cold winter",
    summary: "Hard frosts in winter and warm summers, suited to northern Europe, Canada or the northern US.",
    sampleCaption: "Sample 30-day late-winter thaw",
    minThresholdC: -6,
    maxThresholdC: 24,
    minThresholdF: 20,
    maxThresholdF: 80,
    sampleDailyHighsC: [
      -9, -7, -5, -8, -4, -1, 2, 1, -2, 3,
      5, 4, 1, 6, 9, 11, 8, 5, 3, 7,
      12, 15, 14, 10, 8, 13, 17, 19, 16, 12,
    ],
  },
  {
    id: "warm-summer",
    label: "Warm summer",
    summary: "Mild winters and long hot summers, suited to southern Europe, Australia or the southern US.",
    sampleCaption: "Sample 30-day early-summer build",
    minThresholdC: 10,
    maxThresholdC: 34,
    minThresholdF: 50,
    maxThresholdF: 94,
    sampleDailyHighsC: [
      15, 17, 19, 18, 21, 23, 25, 24, 22, 26,
      28, 30, 29, 27, 25, 28, 31, 33, 35, 34,
      31, 29, 27, 30, 32, 36, 35, 31, 28, 26,
    ],
  },
] as const;

export function getClimatePreset(id: ClimatePresetId): ClimatePreset {
  const found = CLIMATE_PRESETS.find((preset) => preset.id === id);
  return found ?? CLIMATE_PRESETS[0];
}

export function clampBandCount(count: number): number {
  if (!Number.isFinite(count)) return MAX_BAND_COUNT;
  return Math.min(MAX_BAND_COUNT, Math.max(MIN_BAND_COUNT, Math.round(count)));
}

export function celsiusToFahrenheit(tempC: number): number {
  return Math.round((tempC * 9) / 5 + 32);
}

/** Picks `bandCount` (8 to 12) swatches evenly across the 12-band yarn spectrum. */
export function selectSwatches(bandCount: number): YarnSwatch[] {
  const clamped = clampBandCount(bandCount);
  const indices = BAND_INDICES[clamped] ?? BAND_INDICES[12];
  return indices.map((index) => YARN_SPECTRUM[index]);
}

/**
 * Builds `bandCount` contiguous, non-overlapping temperature bands with open ends
 * so record frosts and heatwaves always have a colour.
 */
export function buildPaletteBands(
  unit: TemperatureUnit,
  presetId: ClimatePresetId,
  bandCount: number,
): { bands: PaletteBand[]; stepSize: number } {
  const preset = getClimatePreset(presetId);
  const count = clampBandCount(bandCount);
  const swatches = selectSwatches(count);
  const unitSymbol = unit === "C" ? "°C" : "°F";

  const minThreshold = unit === "C" ? preset.minThresholdC : preset.minThresholdF;
  const maxThreshold = unit === "C" ? preset.maxThresholdC : preset.maxThresholdF;
  const middleBands = count - 2;

  // Clean integer step size covering the preset's span across the middle bands.
  const rawStep = (maxThreshold - minThreshold) / middleBands;
  const stepSize = Math.max(1, Math.round(rawStep));

  // Centre the middle-band span around the preset midpoint so both ends stay balanced.
  const totalMiddleSpan = stepSize * middleBands;
  const midpoint = (minThreshold + maxThreshold) / 2;
  const firstUpper =
    totalMiddleSpan === maxThreshold - minThreshold
      ? minThreshold
      : Math.round(midpoint - totalMiddleSpan / 2);

  const bands: PaletteBand[] = swatches.map((swatch, index) => {
    if (index === 0) {
      return {
        index,
        swatch,
        minTemp: null,
        maxTemp: firstUpper,
        rangeLabel: `Below ${firstUpper}${unitSymbol}`,
        shortRangeLabel: `< ${firstUpper}${unitSymbol}`,
      };
    }
    if (index === count - 1) {
      const lower = firstUpper + (index - 1) * stepSize;
      return {
        index,
        swatch,
        minTemp: lower,
        maxTemp: null,
        rangeLabel: `${lower}${unitSymbol} or above`,
        shortRangeLabel: `${lower}${unitSymbol}+`,
      };
    }
    const lower = firstUpper + (index - 1) * stepSize;
    const upper = lower + stepSize;
    return {
      index,
      swatch,
      minTemp: lower,
      maxTemp: upper,
      rangeLabel: `${lower} to under ${upper}${unitSymbol}`,
      shortRangeLabel: `${lower} to ${upper - 1}${unitSymbol}`,
    };
  });

  return { bands, stepSize };
}

/** Maps any temperature to the unique matching palette band. */
export function matchBandForTemp(bands: readonly PaletteBand[], temp: number): PaletteBand {
  for (const band of bands) {
    const meetsMin = band.minTemp === null || temp >= band.minTemp;
    const meetsMax = band.maxTemp === null || temp < band.maxTemp;
    if (meetsMin && meetsMax) return band;
  }
  return temp < (bands[0].maxTemp ?? 0) ? bands[0] : bands[bands.length - 1];
}

/** Builds the complete interactive palette and 30-day sample blanket strip preview. */
export function buildBlanketPlan(
  unit: TemperatureUnit,
  presetId: ClimatePresetId,
  bandCount: number,
): BlanketPlan {
  const preset = getClimatePreset(presetId);
  const count = clampBandCount(bandCount);
  const unitSymbol = unit === "C" ? "°C" : "°F";
  const { bands, stepSize } = buildPaletteBands(unit, preset.id, count);

  const bandCounts = new Array<number>(bands.length).fill(0);
  const strip: BlanketStripRow[] = preset.sampleDailyHighsC.map((tempC, index) => {
    const temp = unit === "C" ? tempC : celsiusToFahrenheit(tempC);
    const band = matchBandForTemp(bands, temp);
    bandCounts[band.index] += 1;
    return {
      day: index + 1,
      temp,
      tempLabel: `${temp}${unitSymbol}`,
      bandIndex: band.index,
      swatch: band.swatch,
      rangeLabel: band.rangeLabel,
    };
  });

  let colourChanges = 0;
  for (let i = 1; i < strip.length; i++) {
    if (strip[i].bandIndex !== strip[i - 1].bandIndex) {
      colourChanges += 1;
    }
  }

  let coldestDay = strip[0];
  let warmestDay = strip[0];
  for (const row of strip) {
    if (row.temp < coldestDay.temp) coldestDay = row;
    if (row.temp > warmestDay.temp) warmestDay = row;
  }

  const usedBandCount = bandCounts.filter((c) => c > 0).length;

  return {
    unit,
    preset,
    bandCount: count,
    stepSize,
    bands,
    strip,
    bandCounts,
    usedBandCount,
    colourChanges,
    coldestDay,
    warmestDay,
  };
}
