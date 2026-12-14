// The hero's light cycle should recur every 8 to 14 seconds on a pointer device. Every cycle after
// the first was spawned below the canvas, because the grid's drift since load was not allowed for,
// and was thrown away on its first frame (website #67).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DR, GRID, buildCycle, isOffCanvas } from '../app/lib/horizon-cycle.ts';

const sizes: Array<[number, number]> = [[1440, 360], [1920, 432], [2560, 576], [390, 300]];
// Spawn times: the first (3 s), the next few, and ten minutes in.
const seconds = [3, 11, 17, 25, 60, 180, 600];

/** A fixed sequence of "random" numbers, so every run is the same. */
function sequence(...values: number[]) {
  let i = 0;
  return () => values[i++ % values.length];
}

test('a cycle spawned at any time appears on the canvas, at its middle band (#67)', () => {
  for (const [w, h] of sizes) {
    for (const s of seconds) {
      for (const r of [0, 0.25, 0.5, 0.75, 0.999]) {
        const drift = s * 1000 * DR;
        const cycle = buildCycle(w, h, drift, sequence(0.7, r, 0.5));
        const drawnY = cycle.pos.y + drift;
        assert.ok(!isOffCanvas(drawnY, h), `${w}x${h} at ${s}s, r=${r}: drawn at ${drawnY}`);
        // Rounded to a whole cell (up to half a cell) and then moved by the phase (under a cell).
        assert.ok(drawnY >= h * 0.3 - GRID / 2 && drawnY < h * 0.7 + GRID * 1.5, `${w}x${h} at ${s}s: drawn at ${drawnY}`);
      }
    }
  }
});

test('the cycle still rides a grid line', () => {
  for (const s of seconds) {
    const drift = s * 1000 * DR;
    const cycle = buildCycle(1440, 360, drift, sequence(0.2, 0.6, 0.4));
    const phase = drift % GRID;
    const fromLine = (cycle.pos.y + drift - phase) / GRID;
    assert.ok(Math.abs(fromLine - Math.round(fromLine)) < 1e-9, `at ${s}s the cycle is off its grid line`);
  }
});

test('the first cycle, at 3 seconds, is where it always was', () => {
  const drift = 3000 * DR; // 80 px: two whole cells
  const cycle = buildCycle(1440, 360, drift, sequence(0.7, 0.5, 0.5));
  assert.equal(cycle.pos.y + drift, Math.round((360 * 0.5) / GRID) * GRID);
});
