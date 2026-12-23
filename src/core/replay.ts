import { ByteReader, ByteWriter } from './bytes';
import { MODES } from './modes';
import { act, ARITY, createRun, MAX_DECISIONS, reached, type Mode, type Run } from './run';

export const RULES_VERSION = 1;
export const MAX_RECORDING = 12_000;

export function encode(r: Run): Uint8Array {
  const w = new ByteWriter();
  for (const d of r.tape) for (const n of d) w.uint(n);
  return w.finish();
}

/** The journey so far, or null if the bytes are not one. */
export function restore(mode: string, seed: number, data: Uint8Array): Run | null {
  if (!MODES.some((m) => m.id === mode) || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) return null;
  if (!(data instanceof Uint8Array) || data.length > MAX_RECORDING) return null;
  const run = createRun(mode as Mode, seed);
  const read = new ByteReader(data);
  for (let n = 0; !read.done; n++) {
    const code = read.uint();
    const arity = code === null ? undefined : ARITY[code];
    if (code === null || arity === undefined || n >= MAX_DECISIONS) return null;
    const a = arity > 0 ? read.uint() : 0;
    const b = arity > 1 ? read.uint() : 0;
    const length = run.tape.length;
    // A decision that would merge with the one before it was never written this way.
    if (a === null || b === null || !act(run, code, a, b) || run.tape.length !== length + 1) return null;
  }
  return run;
}

export function replay(mode: string, seed: number, data: Uint8Array, cancelled?: () => boolean): { score: number; reached: number; won: boolean; ticks: number } | null {
  if (cancelled?.()) return null;
  const run = restore(mode, seed, data);
  if (!run || run.phase !== 'over') return null;
  return { score: run.score, reached: reached(run), won: run.end === 'arrived', ticks: run.days };
}
