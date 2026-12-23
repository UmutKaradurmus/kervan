import { describe, expect, it } from 'vitest';
import { createSaves } from '../../src/app/saves';
import { ByteReader } from '../../src/core/bytes';
import * as C from '../../src/core';

const fresh = (seed = 1): C.Run => C.createRun('endless', seed);
const event = (r: C.Run, id: string): void => { r.phase = 'event'; r.queue = [C.EVENT_INDEX.get(id)!]; r.target = 1; };
const onward = (r: C.Run): void => { r.phase = 'outcome'; r.queue = []; r.target = 1; r.outcome = { ev: 0, choice: 0, ok: true, fx: {} }; C.act(r, C.NEXT); };

describe('recordings', () => {
  it('refuse a number too big for 32 bits', () => {
    expect(new ByteReader(Uint8Array.from([0x83, 0x80, 0x80, 0x80, 0x10])).uint()).toBeNull();
    expect(new ByteReader(Uint8Array.from([0xff, 0xff, 0xff, 0xff, 0x0f])).uint()).toBe(0xffffffff);
  });
  it('remember the same finest bargain after restoring', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const r = fresh(seed * 977);
      C.playOut(r, seed % 2 ? 'planner' : 'cautious');
      expect(C.restore('endless', seed * 977, C.encode(r))!.best, String(seed)).toEqual(r.best);
    }
    const one = fresh(), many = fresh();
    for (const r of [one, many]) { C.act(r, C.BUY, 4, 8); r.town = 3; }
    C.act(one, C.SELL, 4, 8);
    for (let i = 0; i < 8; i++) C.act(many, C.SELL, 4, 1);
    expect([many.gold, many.best]).toEqual([one.gold, one.best]);
  });
});

describe('a caravan on foot', () => {
  it('goes on without camels while there is food, and can buy one again', () => {
    const r = fresh();
    r.camels = 0; r.food = 20; r.gold = 500;
    onward(r);
    expect([r.phase, r.town]).toEqual(['town', 1]);
    expect(C.capacity(r)).toBe(C.FOOT_LOADS);
    expect(C.roadDays(r, C.roads(r)[0]!)).toBeGreaterThan(C.roads(r)[0]!.days);
    expect(C.act(r, C.CAMEL, 1)).toBe(true);
    expect(C.capacity(r)).toBe(C.LOADS_PER_CAMEL);
  });
  it('ends with neither camels nor food', () => {
    const r = fresh();
    r.camels = 0; r.food = 0;
    onward(r);
    expect([r.phase, r.end]).toEqual(['over', 'camels']);
  });
});

describe('trade', () => {
  it('values unsold cargo at what selling it would bring', () => {
    for (let seed = 0; seed < 100; seed++) {
      const r = fresh(seed);
      r.gold = 5000; r.companions = seed % 2 ? [C.INTERPRETER] : [];
      C.act(r, C.BUY, seed % C.GOODS.length, 9);
      r.town = C.CHANGAN;
      const before = C.wealth(r);
      C.act(r, C.SELL, seed % C.GOODS.length, 9);
      expect(C.wealth(r), String(seed)).toBe(before);
    }
  });
  it('does not take silver for goods there is no room for', () => {
    for (const id of ['potter', 'silkOffer']) {
      const h = C.EVENTS[C.EVENT_INDEX.get(id)!]!;
      h.choices.forEach((c, i) => {
        if (c.cost?.gold === undefined || !(c.ok.good && c.ok.good[1] > 0)) return;
        const r = fresh();
        r.gold = 1000; r.cargo[4] = C.capacity(r);
        event(r, id);
        expect(C.canChoose(r, c), id).toBe(false);
        expect(C.act(r, C.CHOOSE, i)).toBe(false);
        expect(r.gold).toBe(1000);
      });
    }
  });
  it('shows what the town left behind was asking', () => {
    const r = fresh();
    const asked = C.GOODS.map((_, g) => C.buyPrice(r, g));
    expect(r.seen).toBeNull();
    C.act(r, C.DEPART, 0);
    expect(r.seen).toEqual({ town: 0, prices: asked });
  });
});

describe('happenings', () => {
  it('pass over sacks that are no longer there', () => {
    const r = fresh();
    r.food = 30;
    const needs = C.EVENTS.findIndex((h) => h.carrying !== undefined);
    event(r, 'quarrel');
    r.queue.push(needs);
    C.act(r, C.CHOOSE, C.EVENTS[r.queue[0]!]!.choices.findIndex((c) => C.canChoose(r, c)));
    C.act(r, C.NEXT);
    expect(r.phase).not.toBe('event');
  });
});

describe('saved journeys', () => {
  const box = (): { read(k: string): unknown; write(k: string, v: unknown): void } => {
    const m = new Map<string, string>();
    return { read: (k) => JSON.parse(m.get(k) ?? 'null'), write: (k, v) => { m.set(k, JSON.stringify(v)); } };
  };
  const slot = { seed: 1, data: '', score: null, submitted: false, seen: false, stamp: 'a' };
  it('keep yesterday beside today', () => {
    const saves = createSaves(box());
    for (const day of ['2026-12-21', '2026-12-22', '2026-12-23']) saves.writeDaily(day, { ...slot, stamp: day });
    expect(saves.daily('2026-12-22')?.stamp).toBe('2026-12-22');
    expect(saves.daily('2026-12-23')?.stamp).toBe('2026-12-23');
    expect(saves.daily('2026-12-21')).toBeNull();
  });
  it('refuse a huge recording without decoding it', () => {
    const store = box();
    store.write('journey', { rules: C.RULES_VERSION, ...slot, data: 'A'.repeat(1_000_000) });
    expect(createSaves(store).read('journey')).toBeNull();
    store.write('journey', 'rubbish');
    expect(createSaves(store).read('journey')).toBeNull();
  });
});
