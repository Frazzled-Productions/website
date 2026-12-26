export type MainJointId = "beef" | "chicken" | "lamb" | "pork" | "nut-roast";

export type Doneness = "rare" | "medium" | "well-done";

export type SideId =
  | "roast-potatoes"
  | "yorkshire-puddings"
  | "seasonal-veg"
  | "gravy";

export type Appliance = "oven" | "hob" | "prep" | "rest" | "serve";

export type MainJointSpec = {
  id: MainJointId;
  label: string;
  defaultWeightKg: number;
  minWeightKg: number;
  maxWeightKg: number;
  stepWeightKg: number;
  ovenTempFanC: number;
  ovenTempConvC: number;
  restMinutes: number;
  supportedDoneness: readonly Doneness[];
  defaultDoneness: Doneness;
  safetyNote: string;
};

export type SideSpec = {
  id: SideId;
  label: string;
  summary: string;
  defaultSelected: boolean;
  ovenTempFanC?: number;
};

export type RoastPlanInput = {
  joint: MainJointId;
  weightKg: number;
  doneness?: Doneness;
  sides: readonly SideId[];
  /** Target serving time in 24-hour "HH:MM" format (e.g. "14:00"). */
  serveTime: string;
};

export type TimelineStep = {
  id: string;
  dishId: string;
  dishLabel: string;
  /** Minutes relative to midnight on serving day (may be negative if before 00:00). */
  startMinute: number;
  /** End minute relative to midnight on serving day. */
  endMinute: number;
  durationMinutes: number;
  timeLabel: string;
  endTimeLabel: string;
  previousDay: boolean;
  appliance: Appliance;
  applianceLabel: string;
  tempFanC?: number;
  tempConvC?: number;
  title: string;
  detail: string;
  isClash: boolean;
};

export type OvenClash = {
  id: string;
  firstDish: string;
  firstTempFanC: number;
  secondDish: string;
  secondTempFanC: number;
  overlapStartMinute: number;
  overlapEndMinute: number;
  overlapStartLabel: string;
  overlapEndLabel: string;
  overlapMinutes: number;
  suggestion: string;
};

export type RoastPlan = {
  joint: MainJointSpec;
  weightKg: number;
  doneness: Doneness;
  serveMinute: number;
  serveTimeLabel: string;
  firstActionLabel: string;
  totalMinutes: number;
  roastMinutes: number;
  restMinutes: number;
  steps: TimelineStep[];
  clashes: OvenClash[];
};

export const MAIN_JOINTS: readonly MainJointSpec[] = [
  {
    id: "beef",
    label: "Roast beef",
    defaultWeightKg: 1.5,
    minWeightKg: 0.8,
    maxWeightKg: 4.0,
    stepWeightKg: 0.1,
    ovenTempFanC: 170,
    ovenTempConvC: 190,
    restMinutes: 25,
    supportedDoneness: ["rare", "medium", "well-done"],
    defaultDoneness: "medium",
    safetyNote:
      "Check the thickest part with a thermometer: about 60°C for rare, 70°C for medium or 80°C for well done. Cook rolled joints all the way through.",
  },
  {
    id: "chicken",
    label: "Roast chicken",
    defaultWeightKg: 1.8,
    minWeightKg: 1.0,
    maxWeightKg: 3.5,
    stepWeightKg: 0.1,
    ovenTempFanC: 180,
    ovenTempConvC: 200,
    restMinutes: 20,
    supportedDoneness: ["well-done"],
    defaultDoneness: "well-done",
    safetyNote:
      "Cook poultry all the way through: steaming hot in the thickest part of the thigh, no pink meat and juices running clear (at least 75°C).",
  },
  {
    id: "lamb",
    label: "Roast lamb",
    defaultWeightKg: 2.0,
    minWeightKg: 1.0,
    maxWeightKg: 4.0,
    stepWeightKg: 0.1,
    ovenTempFanC: 170,
    ovenTempConvC: 190,
    restMinutes: 20,
    supportedDoneness: ["medium", "well-done"],
    defaultDoneness: "medium",
    safetyNote:
      "Check the thickest part away from the bone: 70 to 75°C for medium or 75 to 80°C for well done. Cook boned and rolled joints all the way through.",
  },
  {
    id: "pork",
    label: "Roast pork",
    defaultWeightKg: 2.0,
    minWeightKg: 1.0,
    maxWeightKg: 4.0,
    stepWeightKg: 0.1,
    ovenTempFanC: 180,
    ovenTempConvC: 200,
    restMinutes: 20,
    supportedDoneness: ["well-done"],
    defaultDoneness: "well-done",
    safetyNote:
      "Cook pork all the way through: steaming hot in the centre, no pink meat and clear juices. Score and salt the skin well before roasting for crackling.",
  },
  {
    id: "nut-roast",
    label: "Nut roast",
    defaultWeightKg: 1.0,
    minWeightKg: 0.5,
    maxWeightKg: 2.0,
    stepWeightKg: 0.1,
    ovenTempFanC: 180,
    ovenTempConvC: 200,
    restMinutes: 10,
    supportedDoneness: ["well-done"],
    defaultDoneness: "well-done",
    safetyNote:
      "Check the centre is piping hot and set firmly. Leaving it to stand in the tin for 10 minutes helps it hold clean slices.",
  },
] as const;

export const SIDES: readonly SideSpec[] = [
  {
    id: "roast-potatoes",
    label: "Roast potatoes",
    summary: "Parboil, steam dry, then roast crisp at 190°C fan",
    defaultSelected: true,
    ovenTempFanC: 190,
  },
  {
    id: "yorkshire-puddings",
    label: "Yorkshire puddings",
    summary: "Rest batter, heat tin and bake at 200°C fan",
    defaultSelected: true,
    ovenTempFanC: 200,
  },
  {
    id: "seasonal-veg",
    label: "Seasonal veg",
    summary: "Trim and boil or steam on the hob",
    defaultSelected: true,
  },
  {
    id: "gravy",
    label: "Gravy",
    summary: "Simmer on the hob with the resting juices",
    defaultSelected: true,
  },
] as const;

export const APPLIANCE_LABELS: Record<Appliance, string> = {
  oven: "Oven",
  hob: "Hob",
  prep: "Prep",
  rest: "Rest",
  serve: "Serve",
};

export const DONENESS_LABELS: Record<Doneness, string> = {
  rare: "Rare",
  medium: "Medium",
  "well-done": "Well done",
};

export function getJointSpec(id: MainJointId): MainJointSpec {
  const found = MAIN_JOINTS.find((joint) => joint.id === id);
  return found ?? MAIN_JOINTS[0];
}

/** Rounds a duration in minutes to the nearest 5 minutes, never below 5. */
export function roundToFiveMinutes(minutes: number): number {
  return Math.max(5, Math.round(minutes / 5) * 5);
}

/** Parses an "HH:MM" 24-hour clock string to minutes since midnight; falls back to 14:00 (840). */
export function parseServeTime(value: string): number {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return 14 * 60;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return 14 * 60;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return 14 * 60;
  return hours * 60 + minutes;
}

/** Formats minutes relative to midnight on serving day as 24-hour "HH:MM" plus previous-day flag. */
export function formatClockMinute(minute: number): {
  label: string;
  previousDay: boolean;
} {
  const previousDay = minute < 0;
  const wrapped = ((minute % 1440) + 1440) % 1440;
  const hours = Math.floor(wrapped / 60);
  const mins = wrapped % 60;
  return {
    label: `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`,
    previousDay,
  };
}

/** Formats a duration in minutes as human-readable UK phrasing (e.g. "1 h 50 min"). */
export function formatDuration(minutes: number): string {
  const rounded = Math.max(0, Math.round(minutes));
  const hours = Math.floor(rounded / 60);
  const mins = rounded % 60;
  if (hours === 0) return `${mins} min`;
  if (mins === 0) return `${hours} h`;
  return `${hours} h ${mins} min`;
}

/**
 * Estimates main joint oven time in minutes (rounded to 5 minutes) from UK guidance:
 * - Beef (Simply Beef & Lamb): rare 20/450g+20, medium 25/450g+25, well done 30/450g+30
 * - Lamb (Simply Beef & Lamb): medium 25/450g+25, well done 30/450g+30
 * - Chicken: 20/450g+20
 * - Pork: 35/450g+35
 * - Nut roast: 35 min + 15 min per kg
 */
export function calculateMainRoastMinutes(
  joint: MainJointId,
  weightKg: number,
  doneness?: Doneness,
): number {
  const spec = getJointSpec(joint);
  const clampedWeight = Math.min(
    spec.maxWeightKg,
    Math.max(spec.minWeightKg, Number.isFinite(weightKg) ? weightKg : spec.defaultWeightKg),
  );
  const chosenDoneness =
    doneness && spec.supportedDoneness.includes(doneness)
      ? doneness
      : spec.defaultDoneness;

  const unitsOf450g = clampedWeight / 0.45;
  switch (joint) {
    case "beef": {
      const rate = chosenDoneness === "rare" ? 20 : chosenDoneness === "well-done" ? 30 : 25;
      return roundToFiveMinutes(unitsOf450g * rate + rate);
    }
    case "lamb": {
      const rate = chosenDoneness === "well-done" ? 30 : 25;
      return roundToFiveMinutes(unitsOf450g * rate + rate);
    }
    case "chicken":
      return roundToFiveMinutes(unitsOf450g * 20 + 20);
    case "pork":
      return roundToFiveMinutes(unitsOf450g * 35 + 35);
    case "nut-roast":
      return roundToFiveMinutes(35 + clampedWeight * 15);
  }
}

function buildClashSuggestion(
  firstDish: string,
  firstTempFanC: number,
  secondDish: string,
  secondTempFanC: number,
  jointLabel: string,
): string {
  const involvesJoint = firstDish === jointLabel || secondDish === jointLabel;
  const highTemp = Math.max(firstTempFanC, secondTempFanC);
  const lowTemp = Math.min(firstTempFanC, secondTempFanC);

  if (involvesJoint) {
    return `Take the ${jointLabel.toLowerCase()} out 20 minutes earlier and let it rest longer under loose foil, then turn the oven up from ${lowTemp}°C fan to ${highTemp}°C fan for the hotter sides.`;
  }
  return `Run both sides together at ${highTemp}°C fan once the joint is resting, and check the lower-temperature dish (${lowTemp}°C fan) 5 to 10 minutes early so it does not catch.`;
}

type DraftStep = Omit<TimelineStep, "timeLabel" | "endTimeLabel" | "previousDay" | "applianceLabel" | "isClash">;

/** Calculates a full backwards Sunday roast timetable and detects single-oven temperature clashes. */
export function calculateRoastPlan(input: RoastPlanInput): RoastPlan {
  const spec = getJointSpec(input.joint);
  const weightKg = Number(
    Math.min(
      spec.maxWeightKg,
      Math.max(spec.minWeightKg, Number.isFinite(input.weightKg) ? input.weightKg : spec.defaultWeightKg),
    ).toFixed(1),
  );
  const doneness =
    input.doneness && spec.supportedDoneness.includes(input.doneness)
      ? input.doneness
      : spec.defaultDoneness;
  const serveMinute = parseServeTime(input.serveTime);
  const selectedSides = new Set(input.sides);

  const roastMinutes = calculateMainRoastMinutes(spec.id, weightKg, doneness);
  const restMinutes = spec.restMinutes;

  // Main joint finishes resting at serving time (carving happens in the last 10 minutes of the rest).
  const jointOutMinute = serveMinute - restMinutes;
  const jointInMinute = jointOutMinute - roastMinutes;
  const jointPrepStart = jointInMinute - 15;

  const draftSteps: DraftStep[] = [];

  draftSteps.push({
    id: "main-prep",
    dishId: spec.id,
    dishLabel: spec.label,
    startMinute: jointPrepStart,
    endMinute: jointInMinute,
    durationMinutes: 15,
    appliance: "prep",
    title: `Prep ${spec.label.toLowerCase()} (${weightKg.toFixed(1)} kg)`,
    detail:
      spec.id === "nut-roast"
        ? "Line the loaf tin, pack the nut roast mixture in evenly and cover with foil."
        : "Pat the joint dry, rub with oil and season well so it is ready when the oven reaches temperature.",
  });

  draftSteps.push({
    id: "main-roast",
    dishId: spec.id,
    dishLabel: spec.label,
    startMinute: jointInMinute,
    endMinute: jointOutMinute,
    durationMinutes: roastMinutes,
    appliance: "oven",
    tempFanC: spec.ovenTempFanC,
    tempConvC: spec.ovenTempConvC,
    title: `Roast ${spec.label.toLowerCase()}`,
    detail: `Roast for ${formatDuration(roastMinutes)} at ${spec.ovenTempFanC}°C fan (${spec.ovenTempConvC}°C conventional). Start checking 15 minutes before the end.`,
  });

  draftSteps.push({
    id: "main-rest",
    dishId: spec.id,
    dishLabel: spec.label,
    startMinute: jointOutMinute,
    endMinute: serveMinute,
    durationMinutes: restMinutes,
    appliance: "rest",
    title: `Rest ${spec.label.toLowerCase()}`,
    detail:
      spec.id === "nut-roast"
        ? `Take out of the oven and leave to stand in the tin for ${restMinutes} minutes before slicing.`
        : `Lift onto a warm board and cover loosely with foil for ${restMinutes} minutes. Carve in the last 10 minutes and keep the juices for gravy.`,
  });

  if (selectedSides.has("roast-potatoes")) {
    const potatoOutMinute = serveMinute - 5;
    const potatoOvenStart = potatoOutMinute - 50; // 5 min hot fat + 45 min roast
    const potatoParboilStart = potatoOvenStart - 20; // 10 min parboil + 10 min drain/steam dry

    draftSteps.push({
      id: "potatoes-parboil",
      dishId: "roast-potatoes",
      dishLabel: "Roast potatoes",
      startMinute: potatoParboilStart,
      endMinute: potatoOvenStart,
      durationMinutes: 20,
      appliance: "hob",
      title: "Parboil and steam dry potatoes",
      detail:
        "Start in cold salted water, simmer 10 minutes until edges soften, then drain, steam dry and shake in the colander to rough up the edges.",
    });

    draftSteps.push({
      id: "potatoes-roast",
      dishId: "roast-potatoes",
      dishLabel: "Roast potatoes",
      startMinute: potatoOvenStart,
      endMinute: potatoOutMinute,
      durationMinutes: 50,
      appliance: "oven",
      tempFanC: 190,
      tempConvC: 210,
      title: "Roast potatoes in hot fat",
      detail:
        "Heat oil or dripping in a roasting tin for 5 to 10 minutes, tip the potatoes in carefully and roast at 190°C fan, turning halfway, until golden and crisp.",
    });
  }

  if (selectedSides.has("yorkshire-puddings")) {
    const yorkshireOutMinute = serveMinute - 2;
    const yorkshireTinIn = yorkshireOutMinute - 35; // 10 min heat tin + 25 min bake
    const batterStart = yorkshireTinIn - 35;

    draftSteps.push({
      id: "yorkshire-batter",
      dishId: "yorkshire-puddings",
      dishLabel: "Yorkshire puddings",
      startMinute: batterStart,
      endMinute: batterStart + 10,
      durationMinutes: 10,
      appliance: "prep",
      title: "Whisk and rest Yorkshire batter",
      detail:
        "Whisk the batter smooth and leave it at room temperature for at least 30 minutes before baking.",
    });

    draftSteps.push({
      id: "yorkshire-bake",
      dishId: "yorkshire-puddings",
      dishLabel: "Yorkshire puddings",
      startMinute: yorkshireTinIn,
      endMinute: yorkshireOutMinute,
      durationMinutes: 35,
      appliance: "oven",
      tempFanC: 200,
      tempConvC: 220,
      title: "Heat tin and bake Yorkshires",
      detail:
        "Heat oil in the tin for 10 minutes at 200°C fan until smoking hot, pour in the batter quickly and bake for 25 minutes without opening the door.",
    });
  }

  if (selectedSides.has("seasonal-veg")) {
    const vegDoneMinute = serveMinute - 3;
    const vegHobStart = vegDoneMinute - 12;
    const vegPrepStart = vegHobStart - 15;

    draftSteps.push({
      id: "veg-prep",
      dishId: "seasonal-veg",
      dishLabel: "Seasonal veg",
      startMinute: vegPrepStart,
      endMinute: vegPrepStart + 10,
      durationMinutes: 10,
      appliance: "prep",
      title: "Trim and prep seasonal veg",
      detail: "Peel carrots and trim greens so they are ready to drop straight into boiling water.",
    });

    draftSteps.push({
      id: "veg-hob",
      dishId: "seasonal-veg",
      dishLabel: "Seasonal veg",
      startMinute: vegHobStart,
      endMinute: vegDoneMinute,
      durationMinutes: 12,
      appliance: "hob",
      title: "Cook seasonal veg on the hob",
      detail: "Boil or steam carrots first, then add greens for the last 4 to 5 minutes so they stay bright.",
    });
  }

  if (selectedSides.has("gravy")) {
    const gravyDoneMinute = serveMinute - 3;
    const gravyStart = gravyDoneMinute - 12;

    draftSteps.push({
      id: "gravy-hob",
      dishId: "gravy",
      dishLabel: "Gravy",
      startMinute: gravyStart,
      endMinute: gravyDoneMinute,
      durationMinutes: 12,
      appliance: "hob",
      title: "Make gravy on the hob",
      detail: "Simmer stock with the roasting tin juices and any resting juices, then season to taste.",
    });
  }

  // Preheat the oven 20 minutes before the earliest oven job.
  const ovenJobs = draftSteps
    .filter((step) => step.appliance === "oven" && typeof step.tempFanC === "number")
    .sort((a, b) => a.startMinute - b.startMinute);

  if (ovenJobs.length > 0) {
    const earliestOven = ovenJobs[0];
    draftSteps.push({
      id: "oven-preheat",
      dishId: "oven",
      dishLabel: "Oven",
      startMinute: earliestOven.startMinute - 20,
      endMinute: earliestOven.startMinute,
      durationMinutes: 20,
      appliance: "oven",
      tempFanC: earliestOven.tempFanC,
      tempConvC: earliestOven.tempConvC,
      title: `Preheat oven to ${earliestOven.tempFanC}°C fan`,
      detail: `Switch the oven on to ${earliestOven.tempFanC}°C fan (${earliestOven.tempConvC}°C conventional) so it is steady before ${earliestOven.dishLabel.toLowerCase()} goes in.`,
    });
  }

  draftSteps.push({
    id: "serve",
    dishId: "serve",
    dishLabel: "Sunday roast",
    startMinute: serveMinute,
    endMinute: serveMinute,
    durationMinutes: 0,
    appliance: "serve",
    title: "Serve Sunday roast",
    detail: "Plate everything onto warmed plates while the potatoes, Yorkshires and gravy are piping hot.",
  });

  // Detect oven temperature clashes across active cooking oven steps (excluding preheat).
  const activeOvenSteps = draftSteps.filter(
    (step) => step.appliance === "oven" && step.id !== "oven-preheat" && typeof step.tempFanC === "number",
  );
  const clashes: OvenClash[] = [];
  const clashingStepIds = new Set<string>();

  for (let i = 0; i < activeOvenSteps.length; i++) {
    for (let j = i + 1; j < activeOvenSteps.length; j++) {
      const a = activeOvenSteps[i];
      const b = activeOvenSteps[j];
      if (a.tempFanC === b.tempFanC) continue;

      const overlapStart = Math.max(a.startMinute, b.startMinute);
      const overlapEnd = Math.min(a.endMinute, b.endMinute);
      if (overlapStart < overlapEnd) {
        clashingStepIds.add(a.id);
        clashingStepIds.add(b.id);
        const startFmt = formatClockMinute(overlapStart);
        const endFmt = formatClockMinute(overlapEnd);
        clashes.push({
          id: `${a.id}__${b.id}`,
          firstDish: a.dishLabel,
          firstTempFanC: a.tempFanC!,
          secondDish: b.dishLabel,
          secondTempFanC: b.tempFanC!,
          overlapStartMinute: overlapStart,
          overlapEndMinute: overlapEnd,
          overlapStartLabel: startFmt.label,
          overlapEndLabel: endFmt.label,
          overlapMinutes: overlapEnd - overlapStart,
          suggestion: buildClashSuggestion(
            a.dishLabel,
            a.tempFanC!,
            b.dishLabel,
            b.tempFanC!,
            spec.label,
          ),
        });
      }
    }
  }

  clashes.sort((a, b) => a.overlapStartMinute - b.overlapStartMinute);

  const appliancePriority: Record<Appliance, number> = {
    oven: 0,
    prep: 1,
    hob: 2,
    rest: 3,
    serve: 4,
  };

  const steps: TimelineStep[] = draftSteps
    .sort((a, b) => {
      if (a.startMinute !== b.startMinute) return a.startMinute - b.startMinute;
      return appliancePriority[a.appliance] - appliancePriority[b.appliance];
    })
    .map((step) => {
      const startFmt = formatClockMinute(step.startMinute);
      const endFmt = formatClockMinute(step.endMinute);
      return {
        ...step,
        timeLabel: startFmt.label,
        endTimeLabel: endFmt.label,
        previousDay: startFmt.previousDay,
        applianceLabel: APPLIANCE_LABELS[step.appliance],
        isClash: clashingStepIds.has(step.id),
      };
    });

  const firstStep = steps[0];
  const serveFmt = formatClockMinute(serveMinute);

  return {
    joint: spec,
    weightKg,
    doneness,
    serveMinute,
    serveTimeLabel: serveFmt.label,
    firstActionLabel: firstStep.timeLabel,
    totalMinutes: serveMinute - firstStep.startMinute,
    roastMinutes,
    restMinutes,
    steps,
    clashes,
  };
}
