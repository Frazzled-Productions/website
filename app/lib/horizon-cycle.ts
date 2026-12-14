// The hero's light cycle (app/components/HorizonGrid.tsx), as pure functions so it can be tested
// without a canvas (website #67).

export const GRID = 40;
export const SCROLL_MS = 1500;
/** Canvas px the grid drifts down per ms. */
export const DR = GRID / SCROLL_MS;

export type Pt = { x: number; y: number };
export type Cycle = { pos: Pt; waypoints: Pt[]; wpIdx: number; trail: Pt[] };

/**
 * A new cycle on a w x h canvas when the grid has drifted `drift` px since load. Everything is drawn
 * at `y + drift`, so the entry is placed `drift` above where it should appear, rounded to whole grid
 * cells so it still rides a grid line. Without that, every cycle after the first ~10 seconds was
 * spawned below the canvas and thrown away on its first frame (#67).
 */
export function buildCycle(w: number, h: number, drift: number, random: () => number = Math.random): Cycle {
  const fromRight = random() > 0.5;
  const rawY = h * 0.3 + random() * h * 0.4;
  // Entry Y must be a pure multiple of GRID - no phase offset.
  // drawnY = entryY + drift = (n*GRID) + drift, which equals grid line n + floor(drift/GRID).
  const entryY = Math.round(rawY / GRID) * GRID - Math.floor(drift / GRID) * GRID;
  const turnX = Math.round((w * 0.25 + random() * w * 0.5) / GRID) * GRID;
  const entry: Pt = fromRight ? { x: w + 20, y: entryY } : { x: -20, y: entryY };
  const turn: Pt = { x: turnX, y: entryY };
  const exitPt: Pt = { x: turnX, y: entryY - 800 };
  return { pos: { ...entry }, waypoints: [entry, turn, exitPt], wpIdx: 1, trail: [{ ...entry }] };
}

/** Whether a cycle drawn at `drawnY` is off a canvas `h` tall (and so is dropped). */
export function isOffCanvas(drawnY: number, h: number): boolean {
  return drawnY < -20 || drawnY > h + 20;
}
