// Zero-dependency deterministic property-test helper for Node's built-in test runner.

export type PropertyOptions = { iterations: number; seed: number };

export type Rng = {
  next(): number;
  int(min: number, max: number): number;
  bool(probability?: number): boolean;
  pick<T>(items: readonly T[]): T;
  string(alphabet: string, minLength: number, maxLength: number): string;
};

/** Seeded 32-bit PRNG (Mulberry32) returning numbers in [0, 1). */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRng(seed: number): Rng {
  const next = mulberry32(seed);
  const int = (min: number, max: number): number => min + Math.floor(next() * (max - min + 1));
  return {
    next,
    int,
    bool: (probability = 0.5) => next() < probability,
    pick: <T>(items: readonly T[]): T => items[int(0, items.length - 1)],
    string: (alphabet: string, minLength: number, maxLength: number): string => {
      const chars = Array.from(alphabet);
      return Array.from({ length: int(minLength, maxLength) }, () => chars[int(0, chars.length - 1)]).join('');
    },
  };
}

function formatFailure(seed: number, iteration: number, input: unknown, error: unknown): Error {
  const reason = error instanceof Error ? error.message : String(error);
  let serialised = String(input);
  try { serialised = JSON.stringify(input) ?? serialised; } catch { /* fall back to String(input) */ }
  return new Error(`Property failed on iteration ${iteration} (seed=${seed}) for input ${serialised}: ${reason}`, { cause: error });
}

export function checkProperty<T>(options: PropertyOptions, gen: (rng: Rng) => T, prop: (input: T, iteration: number) => void): void {
  const rng = createRng(options.seed);
  for (let i = 0; i < options.iterations; i++) {
    const input = gen(rng);
    try { prop(input, i); } catch (error) { throw formatFailure(options.seed, i, input, error); }
  }
}

export async function checkPropertyAsync<T>(options: PropertyOptions, gen: (rng: Rng) => T, prop: (input: T, iteration: number) => Promise<void>): Promise<void> {
  const rng = createRng(options.seed);
  for (let i = 0; i < options.iterations; i++) {
    const input = gen(rng);
    try { await prop(input, i); } catch (error) { throw formatFailure(options.seed, i, input, error); }
  }
}
