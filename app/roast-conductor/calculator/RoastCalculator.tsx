"use client";

import { useState } from "react";
import {
  DONENESS_LABELS,
  MAIN_JOINTS,
  SIDES,
  calculateRoastPlan,
  formatDuration,
  getJointSpec,
  type Doneness,
  type MainJointId,
  type SideId,
} from "../../lib/roast-calculator";

const QUICK_SERVE_TIMES = ["13:00", "14:00", "15:00", "17:00"] as const;

const DEFAULT_SIDES: SideId[] = SIDES.filter((side) => side.defaultSelected).map(
  (side) => side.id,
);

export function RoastCalculator() {
  const [joint, setJoint] = useState<MainJointId>("beef");
  const [weightKg, setWeightKg] = useState<number>(1.5);
  const [doneness, setDoneness] = useState<Doneness>("medium");
  const [sides, setSides] = useState<SideId[]>(DEFAULT_SIDES);
  const [serveTime, setServeTime] = useState<string>("14:00");

  const jointSpec = getJointSpec(joint);

  const plan = calculateRoastPlan({
    joint,
    weightKg,
    doneness,
    sides,
    serveTime,
  });

  function handleSelectJoint(nextJoint: MainJointId) {
    const spec = getJointSpec(nextJoint);
    setJoint(nextJoint);
    setWeightKg(spec.defaultWeightKg);
    setDoneness(spec.defaultDoneness);
  }

  function handleToggleSide(sideId: SideId) {
    setSides((prev) =>
      prev.includes(sideId)
        ? prev.filter((id) => id !== sideId)
        : [...prev, sideId],
    );
  }

  return (
    <div className="space-y-8">
      <section
        aria-label="Roast settings"
        className="rc-tool-panel p-6 md:p-8 space-y-6"
      >
        <div>
          <span
            className="block text-xs font-bold uppercase tracking-wider mb-3"
            style={{ color: "var(--accent)" }}
          >
            1. Main joint
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose main joint">
            {MAIN_JOINTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="rc-pill"
                aria-pressed={joint === item.id}
                onClick={() => handleSelectJoint(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <label
                htmlFor="roast-weight"
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: "var(--accent)" }}
              >
                2. Joint weight
              </label>
              <span
                className="text-base font-bold tabular-nums"
                style={{ color: "var(--text)" }}
              >
                {plan.weightKg.toFixed(1)} kg
              </span>
            </div>
            <input
              id="roast-weight"
              type="range"
              min={jointSpec.minWeightKg}
              max={jointSpec.maxWeightKg}
              step={jointSpec.stepWeightKg}
              value={plan.weightKg}
              onChange={(event) => setWeightKg(Number(event.target.value))}
              className="w-full accent-[var(--primary)] cursor-pointer"
            />
            <div
              className="flex justify-between text-xs mt-1 tabular-nums"
              style={{ color: "var(--text-muted)" }}
            >
              <span>{jointSpec.minWeightKg.toFixed(1)} kg</span>
              <span>{jointSpec.maxWeightKg.toFixed(1)} kg</span>
            </div>

            {jointSpec.supportedDoneness.length > 1 && (
              <div className="mt-4">
                <span
                  className="block text-xs font-semibold mb-2"
                  style={{ color: "var(--text-muted)" }}
                >
                  How you like it
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Doneness">
                  {jointSpec.supportedDoneness.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className="rc-pill"
                      aria-pressed={plan.doneness === option}
                      onClick={() => setDoneness(option)}
                    >
                      {DONENESS_LABELS[option]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="roast-serve-time"
              className="block text-xs font-bold uppercase tracking-wider mb-2"
              style={{ color: "var(--accent)" }}
            >
              3. Serving time
            </label>
            <input
              id="roast-serve-time"
              type="time"
              value={serveTime}
              onChange={(event) => setServeTime(event.target.value || "14:00")}
              className="rc-input w-full text-base font-bold"
            />
            <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label="Quick serving times">
              {QUICK_SERVE_TIMES.map((time) => (
                <button
                  key={time}
                  type="button"
                  className="rc-pill tabular-nums"
                  aria-pressed={serveTime === time}
                  onClick={() => setServeTime(time)}
                >
                  {time}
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
            4. Sides
          </span>
          <div className="grid gap-3 sm:grid-cols-2">
            {SIDES.map((side) => {
              const checked = sides.includes(side.id);
              return (
                <label
                  key={side.id}
                  className="flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer"
                  style={{
                    borderColor: checked
                      ? "var(--primary)"
                      : "var(--rc-border, var(--line))",
                    background: "var(--rc-surface, var(--bg))",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleSide(side.id)}
                    className="mt-1 h-4 w-4 accent-[var(--primary)]"
                  />
                  <span>
                    <span
                      className="block text-sm font-bold"
                      style={{ color: "var(--text)" }}
                    >
                      {side.label}
                    </span>
                    <span
                      className="block text-xs mt-0.5 leading-snug"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {side.summary}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-label="Plan summary" className="grid gap-4 sm:grid-cols-3">
        <div className="rc-tool-panel p-5">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            First job
          </p>
          <p className="text-2xl font-bold mt-1 tabular-nums" style={{ color: "var(--text)" }}>
            {plan.firstActionLabel}
          </p>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            {formatDuration(plan.totalMinutes)} before serving
          </p>
        </div>

        <div className="rc-tool-panel p-5">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            {plan.joint.label} in oven
          </p>
          <p className="text-2xl font-bold mt-1 tabular-nums" style={{ color: "var(--text)" }}>
            {formatDuration(plan.roastMinutes)}
          </p>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            {plan.joint.ovenTempFanC}°C fan, then rest {plan.restMinutes} min
          </p>
        </div>

        <div className="rc-tool-panel p-5">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            Single-oven clashes
          </p>
          <p
            className="text-2xl font-bold mt-1 tabular-nums"
            style={{
              color: plan.clashes.length > 0 ? "var(--primary)" : "var(--text)",
            }}
          >
            {plan.clashes.length === 0
              ? "None"
              : `${plan.clashes.length} ${plan.clashes.length === 1 ? "clash" : "clashes"}`}
          </p>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            Serving at {plan.serveTimeLabel}
          </p>
        </div>
      </section>

      {plan.clashes.length > 0 ? (
        <section aria-label="Oven temperature clashes" className="rc-clash-box p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rc-clash-badge">Oven clash</span>
            <h2 className="text-lg font-bold" style={{ color: "var(--text)" }}>
              Single-oven temperature clashes resolved below
            </h2>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            With one oven, these dishes would normally overlap at different temperatures. The backwards timeline below shifts the joint earlier so it keeps its full cooking time, then uses the resting window for the hotter sides without opening the oven door during the Yorkshire bake:
          </p>
          <ul className="space-y-3">
            {plan.clashes.map((clash) => (
              <li
                key={clash.id}
                className="p-4 rounded-xl border"
                style={{
                  background: "var(--rc-surface, var(--bg))",
                  borderColor: "var(--rc-border, var(--line))",
                }}
              >
                <p className="text-sm font-bold tabular-nums" style={{ color: "var(--text)" }}>
                  {clash.overlapStartLabel} to {clash.overlapEndLabel} ({clash.overlapMinutes} min):{" "}
                  {clash.firstDish} ({clash.firstTempFanC}°C fan) vs {clash.secondDish} ({clash.secondTempFanC}°C fan)
                </p>
                <p className="text-sm mt-1 leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {clash.suggestion}
                </p>
              </li>
            ))}
          </ul>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Roast Conductor spots these clashes automatically, lets you run up to three ovens or an air fryer alongside the main oven, and shifts every remaining alarm if dinner runs late.
          </p>
        </section>
      ) : (
        <section aria-label="Oven temperature check" className="rc-clear-box p-5">
          <p className="text-sm font-bold" style={{ color: "var(--text)" }}>
            No oven temperature clashes
          </p>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Only one oven temperature is needed at a time for this menu.
          </p>
        </section>
      )}

      <section aria-label="Backwards Sunday roast timeline" className="rc-tool-panel p-6 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2
            className="text-xl font-bold"
            style={{ fontFamily: "var(--display)", color: "var(--text)" }}
          >
            Backwards timeline for {plan.serveTimeLabel}
          </h2>
          <span className="text-xs font-semibold tabular-nums" style={{ color: "var(--text-muted)" }}>
            {plan.steps.length} steps
          </span>
        </div>

        <ol className="space-y-3">
          {plan.steps.map((step) => (
            <li
              key={step.id}
              className="rc-step p-4"
              data-appliance={step.appliance}
              data-clash={step.isClash ? "true" : undefined}
            >
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span
                  className="text-base font-bold tabular-nums"
                  style={{ color: "var(--text)" }}
                >
                  {step.timeLabel}
                </span>
                {step.previousDay && (
                  <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
                    (day before)
                  </span>
                )}
                <span className="rc-badge" data-appliance={step.appliance}>
                  {step.applianceLabel}
                  {typeof step.tempFanC === "number" ? ` · ${step.tempFanC}°C fan` : ""}
                </span>
                {step.durationMinutes > 0 && (
                  <span className="text-xs font-medium tabular-nums" style={{ color: "var(--text-muted)" }}>
                    {formatDuration(step.durationMinutes)}
                  </span>
                )}
                {step.isClash && <span className="rc-clash-badge">Temp clash</span>}
              </div>
              <p className="text-sm font-bold" style={{ color: "var(--text)" }}>
                {step.title}
              </p>
              <p className="text-sm mt-0.5 leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {step.detail}
              </p>
            </li>
          ))}
        </ol>

        <p
          className="text-xs mt-6 pt-4 border-t leading-relaxed"
          style={{
            color: "var(--text-muted)",
            borderColor: "var(--rc-border, var(--line))",
          }}
        >
          <strong>Food safety check:</strong> {plan.joint.safetyNote} Timings are planning estimates based on UK guidance.
        </p>
      </section>
    </div>
  );
}
