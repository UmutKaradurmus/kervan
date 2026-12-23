/** Simple traders, for balancing, tests and the test hook. They only use what a player can see. */
import * as D from './data';
import { EVENTS } from './events';
import { encode } from './replay';
import * as R from './run';
import { createRng, int, next, type Rng } from './rng';

export type Style = 'random' | 'cautious' | 'planner';

/** What a traveller knows a town pays, before getting there. */
function expected(r: R.Run, at: number, good: number, talk = true): number {
  const t = D.TOWNS[at]!;
  const f = talk && r.rumours.some((m) => m.town === at && m.good === good) ? 2.1 : t.makes.includes(good) ? .56 : t.craves.includes(good) ? 1.68 : 1;
  return D.BASE_PRICE[good]! * f * .91;
}

function sellDown(r: R.Run, good: number, worth: number): void {
  while (r.cargo[good]! > 0 && R.sellPrice(r, good) >= worth && R.act(r, R.SELL, good, 1));
}

function shop(r: R.Run, road: R.Road, reserve: number, margin: number, far: boolean): void {
  const col = R.town(r).col;
  const ahead = D.TOWNS.map((_, i) => i).filter((i) => D.TOWNS[i]!.col === col + 2);
  // Sell whatever pays better here than it is likely to further on.
  D.GOODS.forEach((_, g) => sellDown(r, g, Math.max(expected(r, road.to, g), ...ahead.map((a) => expected(r, a, g) * .9))));
  let only = -1;
  for (;;) {
    let best = -1, gain = 0;
    D.GOODS.forEach((_, g) => {
      if (!far && only >= 0 && g !== only) return;
      const p = R.buyPrice(r, g);
      const later = far ? Math.max(0, ...ahead.map((a) => expected(r, a, g) * .92)) : 0;
      const m = Math.max(expected(r, road.to, g, far), later) - p;
      if (p > r.gold - reserve || m <= margin) return;
      // The planner weighs what the whole purse would earn: room or silver, whichever runs out first.
      const value = far ? m * Math.min(R.capacity(r) - R.loads(r), (r.gold - reserve) / p) : m / Math.sqrt(p);
      if (value > gain) { best = g; gain = value; }
    });
    if (best < 0 || R.loads(r) >= R.capacity(r) || !R.act(r, R.BUY, best, 1)) return;
    only = best;
  }
}

function roadValue(r: R.Run, road: R.Road, style: Style): number {
  let v = -R.roadDays(r, road) * (r.days > 70 ? 20 : 9) - R.foodNeed(r, road) * 3;
  v -= (road.thirstRisk + road.delayRisk) * (style === 'cautious' ? 12 : 1);
  if (style === 'planner') {
    const gains = D.GOODS.map((_, g) => expected(r, road.to, g) - R.buyPrice(r, g)).sort((a, b) => b - a);
    v += (gains[0]! + gains[1]!) * 3;
    D.GOODS.forEach((_, g) => { v += r.cargo[g]! * expected(r, road.to, g) * .5; });
  }
  return v;
}

/** How much a traveller would like an outcome. */
function worth(r: R.Run, fx: import('./events').Fx): number {
  const calm = r.morale < 35 ? 7 : 3;
  return (fx.gold ?? 0) + (fx.food ?? 0) * (r.food < 8 ? 9 : 3) - (fx.days ?? 0) * (r.days > 80 ? 22 : 10) + (fx.camels ?? 0) * 150
    + (fx.morale ?? 0) * calm + (fx.guard ?? 0) * 50 + (fx.tales ?? 0) * 45 + (fx.cargo ?? 0) * 45 + (fx.good ? fx.good[1] * D.BASE_PRICE[fx.good[0]]! * .8 : 0)
    + (fx.flag ? 90 : 0);
}

function choice(r: R.Run, style: Style): number {
  const h = EVENTS[r.queue[0]!]!;
  let best = 0, score = -Infinity;
  h.choices.forEach((c, i) => {
    if (!R.canChoose(r, c)) return;
    const p = R.odds(r, c);
    const cost = -(c.cost?.gold ?? 0) - (c.cost?.food ?? 0) * 4 - (c.cost?.good ? 70 : 0);
    let v = cost + p * worth(r, c.ok) + (1 - p) * worth(r, c.no ?? {});
    if (style === 'cautious') v -= (1 - p) * 90;
    if (v > score) { score = v; best = i; }
  });
  return best;
}

/** One decision or one visit to the market. */
export function botStep(r: R.Run, style: Style, rng: Rng): void {
  if (r.phase === 'event') {
    if (style === 'random') {
      const open = EVENTS[r.queue[0]!]!.choices.map((_, i) => i).filter((i) => R.canChoose(r, EVENTS[r.queue[0]!]!.choices[i]!));
      R.act(r, R.CHOOSE, open[int(rng, open.length)]!);
    } else R.act(r, R.CHOOSE, choice(r, style));
    return;
  }
  if (r.phase === 'outcome') { R.act(r, R.NEXT); return; }
  if (r.phase !== 'town') return;
  if (r.town === D.CHANGAN) {
    D.GOODS.forEach((_, g) => sellDown(r, g, 0));
    R.act(r, R.FINISH);
    return;
  }
  const options = R.roads(r);
  if (style === 'random') {
    const g = int(rng, D.GOODS.length);
    D.GOODS.forEach((_, k) => { if (next(rng) < .6) sellDown(r, k, 0); });
    for (let i = int(rng, 8); i > 0; i--) R.act(r, R.BUY, g, 1);
    const road = int(rng, options.length);
    while (r.food < R.foodNeed(r, options[road]!) + int(rng, 3) && R.act(r, R.SUPPLY, 1));
    R.act(r, R.DEPART, road);
    return;
  }
  const road = options.map((o) => roadValue(r, o, style));
  const at = road.indexOf(Math.max(...road));
  const want = R.foodNeed(r, options[at]!) + (style === 'cautious' ? Math.ceil(options[at]!.thirstRisk * .8) + 5 : Math.ceil(options[at]!.thirstRisk * .25));
  D.GOODS.forEach((_, g) => sellDown(r, g, expected(r, options[at]!.to, g)));
  // Water before anything: sell something if that is what it takes.
  while (r.food < Math.min(D.MAX_SUPPLIES, want)) {
    if (R.act(r, R.SUPPLY, 1)) continue;
    const g = r.cargo.findIndex((n) => n > 0);
    if (g < 0 || !R.act(r, R.SELL, g, 1)) break;
  }
  if (r.morale < 45 && r.days < 90) R.act(r, R.REST);
  const who = R.forHire(r);
  if (who >= 0 && r.town > 0 && r.gold > D.COMPANION_PRICE[who]! + 250) R.act(r, R.HIRE);
  if (style === 'cautious') { while (r.guard < 2 && r.gold > 300 && R.act(r, R.GUARD, 1)); }
  else if (r.guard < 1 && r.gold > 500) R.act(r, R.GUARD, 1);
  if (r.camels < 1) R.act(r, R.CAMEL, 1);
  const herd = style === 'cautious' ? 3 : D.MAX_CAMELS;
  while (r.camels < herd && r.gold > (style === 'cautious' ? 600 : 100 + R.capacity(r) * 40) && R.town(r).col < 8 && R.act(r, R.CAMEL, 1));
  shop(r, options[at]!, style === 'cautious' ? 200 : 20, style === 'cautious' ? 11 : 5, style === 'planner');
  R.act(r, R.DEPART, at);
}

export function playOut(r: R.Run, style: Style = 'planner'): void {
  const rng = createRng(r.seed ^ 0x5eed);
  for (let i = 0; i < 600 && r.phase !== 'over'; i++) botStep(r, style, rng);
}

export function playBot(mode: string, seed: number): { score: number; data: Uint8Array } {
  const r = R.createRun(mode as R.Mode, seed);
  playOut(r);
  return { score: r.score, data: encode(r) };
}
