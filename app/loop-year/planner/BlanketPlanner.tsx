"use client";

import { useState } from "react";
import {
  CLIMATE_PRESETS,
  MAX_BAND_COUNT,
  MIN_BAND_COUNT,
  buildBlanketPlan,
  type ClimatePresetId,
  type TemperatureUnit,
} from "../../lib/blanket-planner";

const BAND_COUNT_OPTIONS = [8, 9, 10, 11, 12] as const;

export function BlanketPlanner() {
  const [unit, setUnit] = useState<TemperatureUnit>("C");
  const [presetId, setPresetId] = useState<ClimatePresetId>("uk-mild");
  const [bandCount, setBandCount] = useState<number>(12);
  const [selectedBand, setSelectedBand] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const plan = buildBlanketPlan(unit, presetId, bandCount);

  const activeBand =
    selectedBand !== null && selectedBand < plan.bands.length
      ? plan.bands[selectedBand]
      : null;

  const activeDayRow =
    selectedDay !== null
      ? plan.strip.find((row) => row.day === selectedDay) ?? null
      : null;

  function handleBandCountChange(nextCount: number) {
    setBandCount(nextCount);
    setSelectedBand((current) =>
      current !== null && current >= nextCount ? null : current,
    );
  }

  function handleSwatchClick(index: number) {
    setSelectedBand((current) => (current === index ? null : index));
    setSelectedDay(null);
  }

  return (
    <div className="space-y-8">
      <section
        aria-label="Palette settings"
        className="ly-tool-panel p-6 md:p-8 space-y-6"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="min-w-0">
            <span
              className="block text-xs font-bold uppercase tracking-wider mb-3"
              style={{ color: "var(--accent)" }}
            >
              1. Temperature unit
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Temperature unit">
              {(["C", "F"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  className="ly-pill"
                  aria-pressed={unit === option}
                  onClick={() => setUnit(option)}
                >
                  °{option} ({option === "C" ? "Celsius" : "Fahrenheit"})
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <span
              className="block text-xs font-bold uppercase tracking-wider mb-3"
              style={{ color: "var(--accent)" }}
            >
              2. Yarn colours ({MIN_BAND_COUNT} to {MAX_BAND_COUNT} bands)
            </span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Number of yarn bands">
              {BAND_COUNT_OPTIONS.map((count) => (
                <button
                  key={count}
                  type="button"
                  className="ly-pill tabular-nums"
                  aria-pressed={plan.bandCount === count}
                  onClick={() => handleBandCountChange(count)}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <span
            className="block text-xs font-bold uppercase tracking-wider mb-3"
            style={{ color: "var(--accent)" }}
          >
            3. Climate preset
          </span>
          <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Climate preset">
            {CLIMATE_PRESETS.map((preset) => {
              const active = presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className="text-left p-4 rounded-2xl border cursor-pointer transition-colors"
                  aria-pressed={active}
                  onClick={() => {
                    setPresetId(preset.id);
                    setSelectedBand(null);
                    setSelectedDay(null);
                  }}
                  style={{
                    borderColor: active ? "var(--accent)" : "var(--line)",
                    background: active ? "var(--bg)" : "transparent",
                  }}
                >
                  <span
                    className="block text-sm font-bold"
                    style={{ fontFamily: "var(--display)", color: "var(--text)" }}
                  >
                    {preset.label}
                  </span>
                  <span
                    className="block text-xs mt-1 leading-relaxed"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {preset.summary}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-label="Interactive yarn swatch bar" className="ly-tool-panel p-6 md:p-8 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              className="text-xl font-bold"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              {plan.bandCount}-band yarn spectrum ({plan.stepSize}°{plan.unit} steps)
            </h2>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              Click any swatch to highlight matching rows in the 30-day blanket preview below.
            </p>
          </div>
          {activeBand && (
            <button
              type="button"
              className="ly-pill text-xs"
              onClick={() => setSelectedBand(null)}
            >
              Show all bands
            </button>
          )}
        </div>

        <div className="ly-swatch-bar" role="group" aria-label="Yarn colour bands">
          {plan.bands.map((band) => {
            const isSelected = selectedBand === band.index;
            return (
              <button
                key={band.swatch.id}
                type="button"
                className="ly-swatch-btn"
                data-active={isSelected ? "true" : undefined}
                aria-pressed={isSelected}
                aria-label={`${band.swatch.name}, ${band.rangeLabel}`}
                title={`${band.swatch.name}: ${band.rangeLabel}`}
                onClick={() => handleSwatchClick(band.index)}
                style={{
                  backgroundColor: band.swatch.hex,
                  color: band.swatch.textHex,
                }}
              >
                <span className="hidden sm:inline">{band.index + 1}</span>
              </button>
            );
          })}
        </div>

        {activeBand && (
          <div
            className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border"
            style={{ borderColor: "var(--line)", background: "var(--bg)" }}
          >
            <div className="flex items-center gap-3">
              <span
                className="ly-swatch-dot"
                style={{ backgroundColor: activeBand.swatch.hex }}
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold" style={{ color: "var(--text)" }}>
                  {activeBand.swatch.name}: {activeBand.rangeLabel}
                </p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  Appears on {plan.bandCounts[activeBand.index]}{" "}
                  {plan.bandCounts[activeBand.index] === 1 ? "day" : "days"} in the 30-day sample strip
                </p>
              </div>
            </div>
            <span className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
              {activeBand.swatch.hex}
            </span>
          </div>
        )}

        <div className="grid gap-2 sm:grid-cols-2">
          {plan.bands.map((band) => {
            const count = plan.bandCounts[band.index];
            const isSelected = selectedBand === band.index;
            return (
              <button
                key={band.swatch.id}
                type="button"
                onClick={() => handleSwatchClick(band.index)}
                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left cursor-pointer min-w-0"
                style={{
                  borderColor: isSelected ? "var(--accent)" : "var(--line)",
                  background: isSelected ? "var(--bg)" : "transparent",
                }}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="ly-swatch-dot"
                    style={{ backgroundColor: band.swatch.hex }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-bold truncate" style={{ color: "var(--text)" }}>
                      {band.swatch.name}
                    </span>
                    <span className="block text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>
                      {band.rangeLabel}
                    </span>
                  </span>
                </span>
                <span className="text-xs font-semibold tabular-nums shrink-0" style={{ color: "var(--text-muted)" }}>
                  {count} {count === 1 ? "row" : "rows"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Sample 30-day blanket strip preview" className="ly-tool-panel p-6 md:p-8 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              className="text-xl font-bold"
              style={{ fontFamily: "var(--display)", color: "var(--text)" }}
            >
              Sample 30-day blanket strip
            </h2>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              {plan.preset.sampleCaption} ({plan.preset.label}). One knitted or crocheted stripe per day.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="p-3.5 rounded-xl border" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              Colours used
            </p>
            <p className="text-lg font-bold tabular-nums mt-0.5" style={{ color: "var(--text)" }}>
              {plan.usedBandCount} of {plan.bandCount}
            </p>
          </div>
          <div className="p-3.5 rounded-xl border" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              Sample range
            </p>
            <p className="text-lg font-bold tabular-nums mt-0.5" style={{ color: "var(--text)" }}>
              {plan.coldestDay.tempLabel} to {plan.warmestDay.tempLabel}
            </p>
          </div>
          <div className="p-3.5 rounded-xl border" style={{ borderColor: "var(--line)", background: "var(--bg)" }}>
            <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              Colour changes
            </p>
            <p className="text-lg font-bold tabular-nums mt-0.5" style={{ color: "var(--text)" }}>
              {plan.colourChanges} in 30 rows
            </p>
          </div>
        </div>

        {activeDayRow && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl border text-sm"
            style={{ borderColor: "var(--line)", background: "var(--bg)" }}
          >
            <span style={{ color: "var(--text)" }}>
              <strong>Day {activeDayRow.day}:</strong> {activeDayRow.tempLabel} maps to{" "}
              <strong>{activeDayRow.swatch.name}</strong> ({activeDayRow.rangeLabel})
            </span>
            <button
              type="button"
              className="text-xs font-semibold underline cursor-pointer"
              style={{ color: "var(--accent)" }}
              onClick={() => setSelectedDay(null)}
            >
              Clear
            </button>
          </div>
        )}

        <ol
          className="rounded-2xl overflow-hidden border list-none m-0 p-0"
          style={{ borderColor: "var(--line)" }}
          aria-label="30 sample blanket rows"
        >
          {plan.strip.map((row) => {
            const isMatched = selectedBand !== null && row.bandIndex === selectedBand;
            const isUnmatched = selectedBand !== null && row.bandIndex !== selectedBand;
            const isSelectedDay = selectedDay === row.day;
            return (
              <li key={row.day} className="ly-strip-item">
                <button
                  type="button"
                  className="ly-strip-row"
                  aria-pressed={isSelectedDay}
                  data-matched={isMatched ? "true" : undefined}
                  data-unmatched={isUnmatched ? "true" : undefined}
                  onClick={() => {
                    setSelectedDay((current) => (current === row.day ? null : row.day));
                    setSelectedBand(row.bandIndex);
                  }}
                  style={
                    isUnmatched
                      ? {
                          backgroundColor: "var(--bg)",
                          color: "var(--text)",
                          borderLeft: `10px solid ${row.swatch.hex}`,
                        }
                      : {
                          backgroundColor: row.swatch.hex,
                          color: row.swatch.textHex,
                        }
                  }
                >
                  <span className="font-bold">Day {row.day}</span>
                  <span className="font-semibold truncate">{row.swatch.name}</span>
                  <span className="font-bold">{row.tempLabel}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Colour names are plain descriptions rather than any yarn brand&apos;s shade names, so you
          can match them to whichever wool or acrylic you prefer.
        </p>
      </section>
    </div>
  );
}
