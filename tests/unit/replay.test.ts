import { describe, expect, it } from 'vitest';
import * as C from '../../src/core';

const play = (seed: number, style: C.Style): C.Run => {
  const r = C.createRun('endless', seed);
  C.playOut(r, style);
  return r;
};

describe('replay', () => {
  it('gives back the very same journey', () => {
    for (const style of ['random', 'cautious', 'planner'] as const) {
      for (let seed = 1; seed <= 60; seed++) {
        const r = play(seed * 131, style);
        expect(r.phase).toBe('over');
        const data = C.encode(r);
        expect(data.length).toBeLessThan(2000);
        expect(C.replay('endless', seed * 131, data)).toEqual({ score: r.score, reached: r.path.length, won: r.end === 'arrived', ticks: r.days });
      }
    }
  });
  it('rejects unfinished, foreign and padded recordings', () => {
    const r = play(5, 'planner');
    const data = C.encode(r);
    expect(C.replay('endless', 5, data.slice(0, -1))).toBeNull();
    expect(C.replay('endless', 5, Uint8Array.from([...data, C.NEXT]))).toBeNull();
    expect(C.replay('nope', 5, data)).toBeNull();
    expect(C.replay('endless', -1, data)).toBeNull();
    expect(C.replay('endless', 1.5, data)).toBeNull();
    expect(C.replay('endless', 5, new Uint8Array(C.MAX_RECORDING + 1))).toBeNull();
    expect(C.replay('endless', 5, data, () => true)).toBeNull();
    // Two purchases of one thing are always written as one.
    expect(C.restore('endless', 5, Uint8Array.from([C.BUY, 4, 1, C.BUY, 4, 1]))).toBeNull();
    expect(C.restore('endless', 5, Uint8Array.from([C.BUY, 4, 2]))).not.toBeNull();
    expect(C.restore('endless', 5, Uint8Array.from([C.BUY, 4, 0x82, 0]))).toBeNull();
  });
  it('never throws on rubbish', () => {
    const rng = C.createRun('endless', 1);
    let s = 12345;
    const byte = (n: number): number => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return (s >>> 16) % n; };
    for (let i = 0; i < 4000; i++) {
      const data = Uint8Array.from({ length: byte(60) }, () => (byte(3) ? byte(14) : byte(256)));
      expect(() => C.replay('endless', byte(1000), data)).not.toThrow();
    }
    // Damaged honest recordings.
    const good = C.encode(play(9, 'planner'));
    for (let i = 0; i < 1500; i++) {
      const data = good.slice();
      data[byte(data.length)] = byte(256);
      const out = C.replay('endless', 9, data);
      if (out) expect(out.score).toBeGreaterThanOrEqual(0);
    }
    expect(rng.phase).toBe('town');
  });
  it('keeps planning ahead of chance', () => {
    const median = (style: C.Style): number => Array.from({ length: 80 }, (_, i) => play(i * 977 + 3, style).score).sort((a, b) => a - b)[40]!;
    const random = median('random'), cautious = median('cautious'), planner = median('planner');
    expect(random).toBeGreaterThan(40);
    expect(cautious).toBeGreaterThan(random * 2);
    expect(planner).toBeGreaterThan(cautious);
  });
  it('offers the hook a bot run with a score', () => {
    const { score, data } = C.playBot('endless', 20261223);
    expect(score).toBeGreaterThan(0);
    expect(C.replay('endless', 20261223, data)?.score).toBe(score);
  });
});
