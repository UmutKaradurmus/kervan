/**
 * What is kept between visits. Every slot carries the stamp of whoever wrote it last: a tab that was left behind
 * finds a stranger's stamp and keeps its hands off, so no journey is rolled back or replayed.
 */
import { MAX_RECORDING, RULES_VERSION } from '../core';
import { fromBase64 } from './base64';

export interface Slot {
  seed: number;
  data: string;
  /** Null while the journey is still under way. */
  score: number | null;
  submitted: boolean;
  /** The finished journey's scroll has been shown. */
  seen: boolean;
  stamp: string;
}

interface Store { read(key: string): unknown; write(key: string, value: unknown): void }

const LONGEST = 4 * Math.ceil(MAX_RECORDING / 3);
const object = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null && !Array.isArray(v) ? v as Record<string, unknown> : {});

function parse(v: unknown): Slot | null {
  const s = object(v);
  if (s.rules !== RULES_VERSION || typeof s.seed !== 'number' || typeof s.data !== 'string' || typeof s.stamp !== 'string') return null;
  // Refused before decoding: a huge string must not be unpacked just to be thrown away.
  if (s.data.length > LONGEST) return null;
  const score = typeof s.score === 'number' && Number.isInteger(s.score) && s.score >= 0 ? s.score : null;
  return { seed: s.seed, data: s.data, score, submitted: s.submitted === true, seen: s.seen === true, stamp: s.stamp };
}

export const bytesOf = (slot: Slot): Uint8Array => fromBase64(slot.data);

/** `journey` is the free journey under way, `last` the finished one, `daily` one slot per day. */
export function createSaves(store: Store) {
  const days = (): Record<string, unknown> => object(store.read('daily'));
  return {
    read(key: 'journey' | 'last'): Slot | null { return parse(store.read(key)); },
    write(key: 'journey' | 'last', slot: Slot | null): void { store.write(key, slot && { rules: RULES_VERSION, ...slot }); },
    daily(day: string): Slot | null { return parse(days()[day]); },
    /** Writes one day and forgets all but the two latest. */
    writeDaily(day: string, slot: Slot): void {
      const all = { ...days(), [day]: { rules: RULES_VERSION, ...slot } };
      store.write('daily', Object.fromEntries(Object.entries(all).sort(([a], [b]) => (a < b ? 1 : -1)).slice(0, 2)));
    },
  };
}
export type Saves = ReturnType<typeof createSaves>;
export const newStamp = (): string => Math.random().toString(36).slice(2);
