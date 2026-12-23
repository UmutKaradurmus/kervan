import { describe, expect, it } from 'vitest';
import * as C from '../../src/core';
import { STORY } from '../../src/ui/story';
import { COMPANION_TEXT, GOOD_NAMES, TOWN_LINES, TOWN_NAMES, UI } from '../../src/ui/strings';
import { dailySeed } from '../../src/verify';

const fresh = (seed = 1): C.Run => C.createRun('endless', seed);
const event = (r: C.Run, id: string): void => { r.phase = 'event'; r.queue = [C.EVENT_INDEX.get(id)!]; r.target = 1; };

describe('the map', () => {
  it('always offers a way on, to the next column, and never to a dead end', () => {
    for (let seed = 0; seed < 300; seed++) {
      for (let from = 0; from < C.CHANGAN; from++) {
        const roads = C.roadsFrom(seed, from);
        expect(roads.length).toBeGreaterThanOrEqual(2);
        expect(new Set(roads.map((r) => `${r.to}${r.kind}`)).size).toBeGreaterThanOrEqual(2);
        for (const road of roads) {
          expect(C.TOWNS[road.to]!.col).toBe(C.TOWNS[from]!.col + 1);
          expect(road.days).toBeGreaterThan(0);
          expect(road.food).toBeLessThanOrEqual(C.MAX_SUPPLIES);
          expect(road.snow && road.kind !== 'pass').toBe(false);
        }
      }
      expect(C.roadsFrom(seed, C.CHANGAN)).toEqual([]);
    }
  });
  it('gives everyone the same day', () => {
    expect(dailySeed('2026-12-23')).toBe(dailySeed('2026-12-23'));
    expect(dailySeed('2026-12-23')).not.toBe(dailySeed('2026-12-24'));
    expect(C.roadsFrom(dailySeed('2026-12-23'), 0)).toEqual(C.roadsFrom(dailySeed('2026-12-23'), 0));
  });
});

describe('the market', () => {
  it('sells cheaply what a town makes and dearly what it craves', () => {
    for (let seed = 0; seed < 50; seed++) {
      const r = fresh(seed);
      r.rumours = [];
      for (const g of C.TOWNS[0]!.makes) expect(C.buyPrice(r, g)).toBeLessThan(C.BASE_PRICE[g]! * .8);
      for (const g of C.TOWNS[0]!.craves) expect(C.buyPrice(r, g)).toBeGreaterThan(C.BASE_PRICE[g]! * 1.3);
    }
  });
  it('can never be milked by buying and selling in one place', () => {
    for (let seed = 0; seed < 40; seed++) {
      for (let g = 0; g < C.GOODS.length; g++) {
        const r = fresh(seed);
        r.gold = 100_000; r.camels = 8;
        let n = 0;
        while (n < 32 && C.act(r, C.BUY, g, 1)) n++;
        C.act(r, C.SELL, g, n);
        expect(r.gold).toBeLessThan(100_000);
      }
    }
  });
  it('moves the price with every load', () => {
    const r = fresh(3);
    r.gold = 5000;
    const before = C.buyPrice(r, 4);
    C.act(r, C.BUY, 4, 10);
    expect(C.buyPrice(r, 4)).toBeGreaterThan(before);
  });
  it('respects gold, room, and all or nothing', () => {
    const r = fresh();
    expect(C.act(r, C.BUY, 4, 13)).toBe(false);
    expect(r.cargo[4]).toBe(0);
    expect(C.act(r, C.BUY, 4, 12)).toBe(true);
    expect(C.act(r, C.BUY, 4, 1)).toBe(false);
    expect(C.act(r, C.SELL, 0, 1)).toBe(false);
    r.gold = 0;
    r.cargo[4] = 0;
    expect(C.act(r, C.BUY, 4, 1)).toBe(false);
  });
  it('makes one decision of a held button', () => {
    const r = fresh();
    for (let i = 0; i < 5; i++) C.act(r, C.BUY, 4, 1);
    expect(r.tape).toEqual([[C.BUY, 4, 5]]);
    C.act(r, C.SUPPLY, 1); C.act(r, C.SUPPLY, 2);
    expect(r.tape[1]).toEqual([C.SUPPLY, 3]);
  });
  it('doubles the price only for true rumours', () => {
    const r = fresh(9);
    r.rumours = [{ town: 0, good: 2, true: false, heard: 0 }];
    const lie = C.buyPrice(r, 2);
    r.rumours[0]!.true = true;
    expect(C.buyPrice(r, 2)).toBeGreaterThan(lie * 1.7);
  });
  it('hears the truth about four times in five', () => {
    let truths = 0, all = 0;
    for (let seed = 0; seed < 600; seed++) for (const m of fresh(seed).rumours) { all++; truths += m.true ? 1 : 0; }
    expect(truths / all).toBeGreaterThan(.74);
    expect(truths / all).toBeLessThan(.86);
  });
});

describe('the caravan', () => {
  it('keeps its last camel and will not sell one that is loaded', () => {
    const r = fresh();
    C.act(r, C.BUY, 4, 9);
    expect(C.act(r, C.CAMEL, 0)).toBe(false);
    C.act(r, C.SELL, 4, 1);
    expect(C.act(r, C.CAMEL, 0)).toBe(true);
    r.cargo = r.cargo.map(() => 0);
    expect(C.act(r, C.CAMEL, 0)).toBe(true);
    expect(C.act(r, C.CAMEL, 0)).toBe(false);
  });
  it('rests once in a town', () => {
    const r = fresh();
    r.morale = 40;
    expect(C.act(r, C.REST)).toBe(true);
    expect([r.morale, r.days]).toEqual([54, 1]);
    expect(C.act(r, C.REST)).toBe(false);
  });
  it('pays its guards on arrival and lets them go when it cannot', () => {
    const r = fresh();
    C.act(r, C.GUARD, 1); C.act(r, C.GUARD, 1);
    r.gold = 9; r.queue = []; r.food = 30;
    r.phase = 'outcome'; r.target = 1; r.outcome = { ev: 0, choice: 0, ok: true, fx: {} };
    C.act(r, C.NEXT);
    // The guard takes 8 of the 9, lodging what is left.
    expect([r.town, r.guard, r.gold]).toEqual([1, 1, 0]);
  });
  it('lets a falconer save supplies', () => {
    const r = fresh();
    const road = C.roads(r)[0]!;
    const without = C.foodNeed(r, road);
    r.companions = [C.FALCONER];
    expect(C.foodNeed(r, road)).toBe(Math.max(1, without - 3));
  });
  it('suffers on the road when it sets out without supplies', () => {
    const r = fresh(4);
    r.food = 0;
    C.act(r, C.DEPART, 0);
    expect(r.morale).toBeLessThan(40);
    expect(r.camels).toBeLessThan(3);
  });
  it('breaks up when spirits are gone, keeping part of its wealth', () => {
    const r = fresh();
    r.morale = 5; r.food = 30; r.gold = 1000;
    event(r, 'quarrel');
    C.act(r, C.CHOOSE, 2);
    C.act(r, C.NEXT);
    expect([r.phase, r.end]).toEqual(['over', 'morale']);
    expect(r.score).toBe(Math.floor((1000 + 3 * C.CAMEL_SELL) * .4));
    expect(C.act(r, C.NEXT)).toBe(false);
  });
  it('closes the season after 120 days', () => {
    const r = fresh();
    r.days = 121; r.phase = 'outcome'; r.target = 1; r.outcome = { ev: 0, choice: 0, ok: true, fx: {} };
    C.act(r, C.NEXT);
    expect(r.end).toBe('season');
  });
  it('can only finish in Chang\'an, and is rewarded for days to spare', () => {
    const r = fresh();
    expect(C.act(r, C.FINISH)).toBe(false);
    r.town = C.CHANGAN; r.days = 80;
    expect(C.act(r, C.FINISH)).toBe(true);
    expect(C.tally(r).days).toBe(200);
    expect(r.score).toBe(C.tally(r).total);
  });
  it('stops trading, but not travelling, after absurdly many decisions', () => {
    const r = fresh();
    r.gold = 1e7;
    let n = 0;
    while (C.act(r, C.BUY, 4, 1) && C.act(r, C.SELL, 4, 1)) n++;
    expect(n).toBeGreaterThan(1000);
    expect(r.tape.length).toBeLessThanOrEqual(C.MAX_DECISIONS);
    expect(C.encode(r).length).toBeLessThanOrEqual(C.MAX_RECORDING);
    r.cargo = r.cargo.map(() => 0);
    C.playOut(r);
    expect(r.phase).toBe('over');
    expect(C.replay('endless', 1, C.encode(r))).toBeNull(); // the gold was a test's invention
    const honest = fresh();
    for (let i = 0; i < 1400; i++) { C.act(honest, C.BUY, 4, 1); C.act(honest, C.SELL, 4, 1); }
    C.playOut(honest);
    expect(C.replay('endless', 1, C.encode(honest))?.score).toBe(honest.score);
  });
});

describe('happenings', () => {
  it('number at least forty, each with a way that is always open', () => {
    expect(C.EVENTS.length).toBeGreaterThanOrEqual(40);
    expect(new Set(C.EVENTS.map((h) => h.id)).size).toBe(C.EVENTS.length);
    for (const h of C.EVENTS) {
      expect(h.choices.length, h.id).toBeLessThanOrEqual(3);
      expect(h.choices.length, h.id).toBeGreaterThanOrEqual(2);
      expect(h.choices.some((c) => !c.cost && !c.guarded), h.id).toBe(true);
      for (const c of h.choices) expect(c.p !== undefined, h.id).toBe(c.no !== undefined);
    }
  });
  it('raise every flag they wait for', () => {
    const raised = new Set(C.EVENTS.flatMap((h) => h.choices.flatMap((c) => [c.ok.flag, c.no?.flag])));
    for (const h of C.EVENTS) if (h.after) expect(raised.has(h.after), h.id).toBe(true);
    expect(C.EVENTS.filter((h) => h.after).length).toBeGreaterThanOrEqual(5);
  });
  it('are told completely in both languages', () => {
    expect(Object.keys(STORY).sort()).toEqual(C.EVENTS.map((h) => h.id).sort());
    for (const h of C.EVENTS) {
      for (const lang of ['en', 'tr'] as const) {
        const [title, body, options] = STORY[h.id]![lang];
        expect(title && body, h.id).toBeTruthy();
        expect(options.length, h.id).toBe(h.choices.length);
        h.choices.forEach((c, i) => {
          expect(options[i]![0] && options[i]![1], `${h.id} ${lang} ${i}`).toBeTruthy();
          expect(Boolean(options[i]![2]), `${h.id} ${lang} ${i} failure text`).toBe(c.p !== undefined);
        });
      }
    }
  });
  it('have complete words around them, without broken Turkish', () => {
    expect(Object.keys(UI.tr).sort()).toEqual(Object.keys(UI.en).sort());
    for (const list of [TOWN_NAMES, TOWN_LINES]) for (const lang of ['en', 'tr'] as const) expect(list[lang].length).toBe(C.TOWNS.length);
    expect(GOOD_NAMES.tr.length).toBe(C.GOODS.length);
    expect(COMPANION_TEXT.tr.length).toBe(C.COMPANIONS.length);
    expect(JSON.stringify([UI, STORY, TOWN_LINES, COMPANION_TEXT])).not.toMatch(/[ÃÅÄ�]/);
    for (const key of Object.keys(UI.en) as (keyof typeof UI.en)[]) {
      expect([...new Set(UI.tr[key].match(/\{\w+\}/g))].sort(), key).toEqual([...new Set(UI.en[key].match(/\{\w+\}/g))].sort());
    }
  });
  it('refuse what cannot be paid, and charge what is', () => {
    const r = fresh();
    r.gold = 10; event(r, 'bandits');
    expect(C.act(r, C.CHOOSE, 0)).toBe(false);
    r.gold = 100;
    expect(C.act(r, C.CHOOSE, 0)).toBe(true);
    expect(r.gold).toBe(40);
    expect(r.outcome!.fx.gold).toBe(-60);
  });
  it('favour guards and companions', () => {
    const r = fresh();
    const fight = C.EVENTS[C.EVENT_INDEX.get('bandits')!]!.choices[1]!;
    const alone = C.odds(r, fight);
    r.guard = 3;
    expect(C.odds(r, fight)).toBeGreaterThan(alone + .5);
  });
  it('bring an old acquaintance back', () => {
    let met = 0, back = 0;
    for (let seed = 1; seed < 600; seed++) {
      const r = fresh(seed);
      C.playOut(r);
      if (r.flags.includes('merchant')) { met++; back += r.log.some((e) => C.EVENTS[e.ev]!.id === 'merchantReturns') ? 1 : 0; }
      expect(new Set(r.log.map((e) => e.ev)).size).toBe(r.log.length);
    }
    expect(met).toBeGreaterThan(10);
    expect(back / met).toBeGreaterThan(.5);
  });
});
