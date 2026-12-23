/**
 * A journey is a list of decisions. `act` applies one, refuses what is not allowed and writes the rest down;
 * the same list replayed from the same seed gives the same journey, on the server too.
 */
import * as D from './data';
import { EVENTS, type Choice, type Fx } from './events';
import { createRng, int, next, type Rng } from './rng';

export type Mode = 'endless' | 'daily';
export type Phase = 'town' | 'event' | 'outcome' | 'over';
export type End = 'arrived' | 'thirst' | 'camels' | 'morale' | 'season';

export const BUY = 1, SELL = 2, SUPPLY = 3, CAMEL = 4, GUARD = 5, HIRE = 6, REST = 7, DEPART = 8, CHOOSE = 9, NEXT = 10, FINISH = 11;
/** Arguments each decision carries. */
export const ARITY: Readonly<Record<number, number>> = { 1: 2, 2: 2, 3: 1, 4: 1, 5: 1, 6: 0, 7: 0, 8: 1, 9: 1, 10: 0, 11: 0 };
/** After this many decisions trading closes, so that a journey always has an end and a recording a size. */
export const MAX_DECISIONS = 2500;
export const RESERVED = 200;

export interface Road {
  to: number; kind: D.RoadKind; days: number; food: number; snow: boolean;
  /** At worst this much more water (heat) and this many more days (snow, mud). */
  thirstRisk: number; delayRisk: number;
}
export interface Rumour { town: number; good: number; true: boolean; heard: number }
export interface Outcome { ev: number; choice: number; ok: boolean; fx: Fx }
export interface Entry extends Outcome { day: number; at: number }
export interface Trade { good: number; town: number; loads: number; profit: number }

export interface Run {
  mode: Mode;
  seed: number;
  phase: Phase;
  town: number;
  /** Towns visited, Trabzon first. */
  path: number[];
  kinds: D.RoadKind[];
  days: number;
  gold: number;
  food: number;
  camels: number;
  morale: number;
  guard: number;
  companions: number[];
  cargo: number[];
  /** Gold spent on what is in the packs, per good. */
  paid: number[];
  /** Loads bought minus sold in this town: it moves the price. */
  net: number[];
  rumours: Rumour[];
  /** Buying prices in the town last left. */
  seen: { town: number; prices: number[] } | null;
  /** The run of sales now going on, for the finest bargain. */
  sale: Trade | null;
  flags: string[];
  used: number[];
  queue: number[];
  target: number;
  outcome: Outcome | null;
  log: Entry[];
  tales: number;
  best: Trade | null;
  /** Days of this leg spent without water or food. */
  thirst: number;
  rested: boolean;
  end: End | null;
  score: number;
  tape: number[][];
}

/** A value in [0, 1) that depends only on its labels: the same question always has the same answer. */
export function roll(seed: number, a: number, b = 0, c = 0): number {
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  for (const v of [a, b, c]) h = Math.imul(h ^ (h >>> 13) ^ (v + 0x632be5ab), 0xc2b2ae35);
  return next(createRng(h ^ (h >>> 16)));
}

export function capacity(r: Run): number { return r.camels > 0 ? r.camels * D.LOADS_PER_CAMEL : D.FOOT_LOADS; }
export function lodging(r: Run): number { return D.LODGING + r.camels * D.LODGING_CAMEL; }
/** Walking takes longer than riding beside camels. */
export function roadDays(r: Run, road: Road): number { return r.camels > 0 ? road.days : road.days + 3; }
export function loads(r: Run): number { return r.cargo.reduce((s, n) => s + n, 0); }
export function has(r: Run, companion: number): boolean { return r.companions.includes(companion); }
export function town(r: Run): D.Town { return D.TOWNS[r.town]!; }

/** The price of one load in `at` after `net` loads changed hands there. */
export function priceAt(r: Run, at: number, good: number, net: number): number {
  const t = D.TOWNS[at]!;
  let f = t.makes.includes(good) ? .56 : t.craves.includes(good) ? 1.68 : 1;
  if (r.rumours.some((m) => m.true && m.town === at && m.good === good)) f = 2.3;
  // A little luck per town, and slow tides over the season.
  f *= .9 + .2 * roll(r.seed, 11, at, good);
  f *= .95 + .1 * roll(r.seed, 12, at * 8 + good, Math.floor(r.days / 12));
  const pressure = Math.min(1.5, Math.max(.6, 1 + .028 * net));
  return Math.max(2, Math.round(D.BASE_PRICE[good]! * f * pressure));
}
export function buyPrice(r: Run, good: number): number { return priceAt(r, r.town, good, r.net[good]!); }
/** What one load fetches here when the market stands at `net`. */
function proceeds(r: Run, good: number, net: number): number {
  return Math.floor(priceAt(r, r.town, good, net - 1) * (has(r, D.INTERPRETER) ? .97 : .91));
}
export function sellPrice(r: Run, good: number): number { return proceeds(r, good, r.net[good]!); }
export function supplyPrice(r: Run): number { return town(r).water; }

/** The roads out of a town, fixed by the seed. */
export function roadsFrom(seed: number, from: number): Road[] {
  const col = D.TOWNS[from]!.col;
  if (col >= D.LAST_COLUMN) return [];
  const ahead: number[] = [];
  D.TOWNS.forEach((t, i) => { if (t.col === col + 1) ahead.push(i); });
  const first = Math.floor(roll(seed, 21, from) * 3);
  const step = roll(seed, 22, from) < .5 ? 1 : 2;
  const targets = ahead.length > 1 ? [ahead[0]!, ahead[1]!] : [ahead[0]!, ahead[0]!];
  if (roll(seed, 23, from) < .3) targets.push(targets[Math.floor(roll(seed, 24, from) * 2)]!);
  return targets.map((to, i) => {
    const kind = D.ROAD_KINDS[(first + i * step) % 3]!;
    const extra = Math.floor(roll(seed, 25, from, i) * 2);
    const days = (kind === 'desert' ? 7 : kind === 'pass' ? 9 : 12) + extra;
    const food = kind === 'desert' ? days + 4 : kind === 'pass' ? days + 1 : days - 3;
    const snow = kind === 'pass' && roll(seed, 26, from, i) < .5;
    return { to, kind, days, food, snow, thirstRisk: kind === 'desert' ? 6 : snow ? 4 : 0, delayRisk: snow ? 6 : kind === 'desert' ? 2 : 0 };
  });
}
export function roads(r: Run): Road[] { return roadsFrom(r.seed, r.town); }

/** Days of supplies a road will really eat, with the company along. */
export function foodNeed(r: Run, road: Road): number {
  return Math.max(1, road.food - (has(r, D.FALCONER) ? 3 : 0));
}

/** The companion waiting for work in this town, or -1. */
export function forHire(r: Run): number {
  if (r.companions.length >= D.MAX_COMPANIONS || r.town === D.CHANGAN) return -1;
  if (r.town !== 0 && roll(r.seed, 31, r.town) > .65) return -1;
  const c = Math.floor(roll(r.seed, 32, r.town) * D.COMPANIONS.length);
  return r.companions.includes(c) ? -1 : c;
}

function arrive(r: Run, at: number): void {
  r.town = at;
  r.path.push(at);
  r.net = D.GOODS.map(() => 0);
  r.rested = false;
  r.phase = 'town';
  r.target = -1;
  hearRumour(r);
}

/** Travellers talk: a town further east pays double for something. Four times in five they are right. */
function hearRumour(r: Run): void {
  const col = town(r).col;
  const places: number[] = [];
  D.TOWNS.forEach((t, i) => { if (t.col > col && t.col <= col + 3) places.push(i); });
  if (!places.length) return;
  const at = places[Math.floor(roll(r.seed, 41, r.town) * places.length)]!;
  const goods = D.GOODS.map((_, g) => g).filter((g) => !D.TOWNS[at]!.makes.includes(g));
  const good = goods[Math.floor(roll(r.seed, 42, r.town) * goods.length)]!;
  if (r.rumours.some((m) => m.town === at && m.good === good)) return;
  r.rumours.push({ town: at, good, true: roll(r.seed, 43, r.town) < .8, heard: r.town });
}

export function createRun(mode: Mode, seed: number): Run {
  const r: Run = {
    mode, seed: seed >>> 0, phase: 'town', town: 0, path: [], kinds: [], days: 0, gold: D.START_GOLD, food: D.START_SUPPLIES,
    camels: D.START_CAMELS, morale: D.START_MORALE, guard: 0, companions: [], cargo: D.GOODS.map(() => 0), paid: D.GOODS.map(() => 0),
    net: [], rumours: [], seen: null, sale: null, flags: [], used: [], queue: [], target: -1, outcome: null,
    log: [], tales: 0, best: null, thirst: 0, rested: false, end: null, score: 0, tape: [],
  };
  arrive(r, 0);
  return r;
}

/** Gold plus what the packs would fetch here, without moving the market. */
export function wealth(r: Run): number {
  let w = r.gold + r.camels * D.CAMEL_SELL;
  r.cargo.forEach((n, g) => { for (let i = 0; i < n; i++) w += proceeds(r, g, r.net[g]! - i); });
  return w;
}

export interface Tally { gold: number; goods: number; days: number; tales: number; share: number; total: number }
export function tally(r: Run): Tally {
  const goods = wealth(r) - r.gold;
  const arrived = r.end === 'arrived';
  const days = arrived ? Math.max(0, D.SEASON_DAYS - r.days) * 5 : 0;
  const tales = r.tales * 30;
  const share = arrived ? 1 : r.end === 'season' ? .6 : .4;
  return { gold: r.gold, goods, days, tales, share, total: Math.max(0, Math.floor((r.gold + goods) * share) + days + tales) };
}

function finish(r: Run, end: End): void {
  r.end = end;
  r.phase = 'over';
  r.queue = [];
  r.score = tally(r).total;
}

/** Lost hope, or neither camels nor water, ends a journey. */
function checkEnd(r: Run): boolean {
  const stranded = r.camels <= 0 && r.food <= 0;
  const end: End | null = stranded ? (r.thirst > 0 ? 'thirst' : 'camels') : r.morale <= 0 ? (r.thirst > 0 ? 'thirst' : 'morale') : null;
  if (end) finish(r, end);
  return end !== null;
}

/** Loads go from the fullest pack first. Returns how many went, per good. */
function drop(r: Run, n: number): void {
  for (let i = 0; i < n; i++) {
    let most = -1;
    r.cargo.forEach((c, g) => { if (c > 0 && (most < 0 || c > r.cargo[most]!)) most = g; });
    if (most < 0) return;
    remove(r, most, 1);
  }
}
function remove(r: Run, g: number, n: number): void {
  const k = Math.min(n, r.cargo[g]!);
  if (k <= 0) return;
  r.paid[g] = r.paid[g]! - Math.round(r.paid[g]! * k / r.cargo[g]!);
  r.cargo[g] = r.cargo[g]! - k;
}

/** Applies what happened and returns what really changed, for the telling. */
function apply(r: Run, fx: Fx): Fx {
  const before = { gold: r.gold, food: r.food, camels: r.camels, morale: r.morale, guard: r.guard, days: r.days, cargo: loads(r) };
  r.gold = Math.max(0, r.gold + (fx.gold ?? 0));
  r.camels = Math.min(D.MAX_CAMELS, Math.max(0, r.camels + (fx.camels ?? 0)));
  const hungry = Math.max(0, -(r.food + (fx.food ?? 0)));
  r.food = Math.min(D.MAX_SUPPLIES, Math.max(0, r.food + (fx.food ?? 0)));
  r.guard = Math.min(D.MAX_GUARDS, Math.max(0, r.guard + (fx.guard ?? 0)));
  r.days = Math.max(0, r.days + (fx.days ?? 0));
  r.morale = Math.min(100, Math.max(0, r.morale + (fx.morale ?? 0) - hungry * 6));
  r.thirst += hungry;
  r.tales += fx.tales ?? 0;
  if (fx.flag) r.flags.push(fx.flag);
  if (fx.cargo) drop(r, -fx.cargo);
  let goodGain = 0;
  if (fx.good) {
    const [g, n] = fx.good;
    if (n > 0) { goodGain = Math.min(n, capacity(r) - loads(r)); r.cargo[g] = r.cargo[g]! + goodGain; } else remove(r, g, -n);
  }
  drop(r, loads(r) - capacity(r));
  const real: Fx = {};
  const note = (key: 'gold' | 'food' | 'camels' | 'morale' | 'guard' | 'days', v: number): void => { if (v) real[key] = v; };
  note('gold', r.gold - before.gold); note('food', r.food - before.food); note('camels', r.camels - before.camels);
  note('morale', r.morale - before.morale); note('guard', r.guard - before.guard); note('days', r.days - before.days);
  if (fx.tales) real.tales = fx.tales;
  if (fx.good && fx.good[1] > 0) real.good = [fx.good[0], goodGain];
  const lost = before.cargo + goodGain - loads(r);
  if (lost > 0) real.cargo = -lost;
  return real;
}

export function canChoose(r: Run, c: Choice): boolean {
  const k = c.cost;
  if (c.guarded && r.guard < 1) return false;
  if (!k) return true;
  if (lacksRoom(r, c)) return false;
  return r.gold >= (k.gold ?? 0) && r.food >= (k.food ?? 0) && (!k.good || r.cargo[k.good[0]]! >= k.good[1]);
}

/** A purchase that would not fit in the packs is not offered. */
export function lacksRoom(r: Run, c: Choice): boolean {
  const gain = c.ok.good?.[1] ?? 0;
  return c.cost?.gold !== undefined && gain > 0 && capacity(r) - loads(r) < gain;
}

export function odds(r: Run, c: Choice): number {
  if (c.p === undefined) return 1;
  let p = c.p + (c.guard ?? 0) * r.guard + (c.morale ?? 0) * (r.morale - 50);
  for (const id of r.companions) p += c.with?.[id] ?? 0;
  return Math.min(.95, Math.max(.05, p));
}

/** Which happenings this leg brings: returns of old acquaintances first, then chance. */
function pick(r: Run, road: Road, rng: Rng): number[] {
  const col = town(r).col;
  const kind = road.kind[0]!;
  const fits = (i: number): boolean => {
    const h = EVENTS[i]!;
    return !r.used.includes(i) && h.on.includes(kind) && col >= h.from && col <= h.to
      && (!h.after || r.flags.includes(h.after)) && (h.carrying === undefined || r.cargo[h.carrying]! > 0);
  };
  const all = EVENTS.map((_, i) => i).filter(fits);
  const due = all.filter((i) => EVENTS[i]!.after);
  const rest = all.filter((i) => !EVENTS[i]!.after);
  const n = road.kind === 'valley' ? 2 + (next(rng) < .3 ? 1 : 0) : 1 + (next(rng) < .55 ? 1 : 0);
  const out: number[] = [];
  if (due.length && next(rng) < .75) out.push(due[int(rng, due.length)]!);
  if (road.snow && next(rng) < .7) {
    const s = rest.find((i) => EVENTS[i]!.id === 'snow');
    if (s !== undefined && out.length < n) out.push(s);
  }
  // Meetings that start a story come up more often early on.
  while (out.length < n && rest.length) {
    const i = rest[int(rng, rest.length)]!;
    if (out.includes(i)) rest.splice(rest.indexOf(i), 1);
    else out.push(i);
  }
  return out;
}

/** Damp sacks cannot trouble a caravan whose sacks are gone. */
function prune(r: Run): void {
  while (r.queue.length) {
    const good = EVENTS[r.queue[0]!]!.carrying;
    if (good === undefined || r.cargo[good]! > 0) return;
    r.queue.shift();
  }
}

function depart(r: Run, road: Road): void {
  const rng = createRng(Math.floor(roll(r.seed, 51, r.town, road.to * 4 + D.ROAD_KINDS.indexOf(road.kind)) * 4294967296));
  r.phase = 'event';
  r.thirst = 0;
  r.target = road.to;
  r.queue = pick(r, road, rng);
  r.kinds.push(road.kind);
  r.outcome = null;
  r.seen = { town: r.town, prices: D.GOODS.map((_, g) => buyPrice(r, g)) };
  // Heat and snow: how bad it gets is the road's secret, how bad it can get is not.
  const luck = next(rng);
  const heat = Math.floor(luck * (road.thirstRisk + 1));
  const delay = Math.floor(next(rng) * (road.delayRisk + 1));
  const need = foodNeed(r, road) + heat;
  apply(r, { days: roadDays(r, road) + delay, food: -need, morale: road.kind === 'desert' ? -7 : road.kind === 'pass' ? -6 : -2 });
  // Going hungry costs animals too.
  if (r.thirst >= 3) r.camels = Math.max(0, r.camels - Math.floor(r.thirst / 3));
  drop(r, loads(r) - capacity(r));
  if (checkEnd(r)) return;
  prune(r);
  if (!r.queue.length) reach(r);
}

function reach(r: Run): void {
  r.outcome = null;
  if (r.days > D.SEASON_DAYS) { r.town = r.target; r.path.push(r.target); finish(r, 'season'); return; }
  const wages = r.guard * D.GUARD_WAGE;
  if (wages > r.gold) r.guard = Math.floor(r.gold / D.GUARD_WAGE);
  r.gold -= r.guard * D.GUARD_WAGE;
  r.morale = Math.min(100, r.morale + 4 + (has(r, D.STORYTELLER) ? 5 : 0));
  // A bed and fodder cost silver; who cannot pay sleeps outside the walls and minds it.
  const fee = lodging(r);
  if (fee > r.gold) r.morale = Math.max(1, r.morale - 10);
  r.gold = Math.max(0, r.gold - fee);
  arrive(r, r.target);
}

function choose(r: Run, index: number): boolean {
  const id = r.queue[0];
  if (r.phase !== 'event' || id === undefined) return false;
  const h = EVENTS[id]!;
  const c = h.choices[index];
  if (!c || !canChoose(r, c)) return false;
  r.queue.shift();
  r.used.push(id);
  const k = c.cost;
  if (k) {
    r.gold -= k.gold ?? 0;
    r.food -= k.food ?? 0;
    if (k.good) remove(r, k.good[0], k.good[1]);
  }
  const ok = c.p === undefined || roll(r.seed, 61, id, index) < odds(r, c);
  const fx = apply(r, ok ? c.ok : c.no ?? {});
  // What was paid belongs to the telling as well.
  if (k?.gold) fx.gold = (fx.gold ?? 0) - k.gold;
  if (k?.food) fx.food = (fx.food ?? 0) - k.food;
  if (k?.good) fx.cargo = (fx.cargo ?? 0) - k.good[1];
  r.outcome = { ev: id, choice: index, ok, fx };
  r.log.push({ ...r.outcome, day: r.days, at: r.town });
  r.phase = 'outcome';
  return true;
}

function trade(r: Run, code: number, g: number, n: number): boolean {
  if (r.phase !== 'town' || g < 0 || g >= D.GOODS.length || n < 1 || n > 64) return false;
  // All or nothing, and load by load, so that six at once and one six times leave the very same state.
  let gold = r.gold, net = r.net[g]!, have = r.cargo[g]!, paid = r.paid[g]!;
  const last = r.tape[r.tape.length - 1];
  let sale = code === SELL && last?.[0] === SELL && last[1] === g ? r.sale : null;
  let best = r.best;
  for (let i = 0; i < n; i++) {
    if (code === BUY) {
      const p = priceAt(r, r.town, g, net);
      if (gold < p || loads(r) + i >= capacity(r)) return false;
      gold -= p; net++; have++; paid += p;
    } else {
      if (have <= 0) return false;
      const p = proceeds(r, g, net);
      const cost = Math.round(paid / have);
      gold += p; net--; have--; paid -= cost;
      sale = { good: g, town: r.town, loads: (sale?.loads ?? 0) + 1, profit: (sale?.profit ?? 0) + p - cost };
      if (sale.profit > (best?.profit ?? 0)) best = sale;
    }
  }
  r.gold = gold; r.net[g] = net; r.cargo[g] = have; r.paid[g] = paid;
  r.sale = sale; r.best = best;
  return true;
}

function perform(r: Run, code: number, a: number, b: number): boolean {
  switch (code) {
    case BUY: case SELL: return trade(r, code, a, b);
    case SUPPLY: {
      const cost = a * supplyPrice(r);
      if (r.phase !== 'town' || a < 1 || a > D.MAX_SUPPLIES || r.food + a > D.MAX_SUPPLIES || r.gold < cost) return false;
      r.gold -= cost; r.food += a;
      return true;
    }
    case CAMEL:
      if (r.phase !== 'town') return false;
      if (a === 1) {
        if (r.camels >= D.MAX_CAMELS || r.gold < D.CAMEL_PRICE) return false;
        r.gold -= D.CAMEL_PRICE; r.camels++;
      } else {
        // Never the last camel, and never one that is carrying something.
        if (a !== 0 || r.camels <= 1 || loads(r) > capacity(r) - D.LOADS_PER_CAMEL) return false;
        r.gold += D.CAMEL_SELL; r.camels--;
      }
      return true;
    case GUARD:
      if (r.phase !== 'town') return false;
      if (a === 1) {
        if (r.guard >= D.MAX_GUARDS || r.gold < D.GUARD_PRICE) return false;
        r.gold -= D.GUARD_PRICE; r.guard++;
      } else {
        if (a !== 0 || r.guard <= 0) return false;
        r.guard--;
      }
      return true;
    case HIRE: {
      const c = forHire(r);
      if (r.phase !== 'town' || c < 0 || r.gold < D.COMPANION_PRICE[c]!) return false;
      r.gold -= D.COMPANION_PRICE[c]!; r.companions.push(c);
      return true;
    }
    case REST:
      if (r.phase !== 'town' || r.rested || r.gold < D.REST_PRICE || r.morale >= 100 || r.days >= D.SEASON_DAYS) return false;
      r.gold -= D.REST_PRICE; r.days++; r.rested = true;
      r.morale = Math.min(100, r.morale + (has(r, D.HEALER) ? 20 : 14));
      return true;
    case DEPART: {
      const road = roads(r)[a];
      if (r.phase !== 'town' || !road) return false;
      depart(r, road);
      return true;
    }
    case CHOOSE: return choose(r, a);
    case NEXT:
      if (r.phase !== 'outcome') return false;
      if (checkEnd(r)) return true;
      prune(r);
      if (r.queue.length) { r.phase = 'event'; r.outcome = null; } else reach(r);
      return true;
    case FINISH:
      if (r.phase !== 'town' || r.town !== D.CHANGAN) return false;
      finish(r, 'arrived');
      return true;
    default: return false;
  }
}

/** Trading and housekeeping: what stops being possible when a journey has gone on absurdly long. */
function optional(code: number): boolean { return code <= REST; }

/** Applies one decision. False, and nothing changes, when it is not allowed. */
export function act(r: Run, code: number, a = 0, b = 0): boolean {
  const arity = ARITY[code];
  if (arity === undefined || r.phase === 'over') return false;
  if (arity < 2) b = 0;
  if (arity < 1) a = 0;
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < 0) return false;
  // Repeated trades of one thing are one decision: holding a button must not grow the recording.
  const last = r.tape[r.tape.length - 1];
  const merge = (code === BUY || code === SELL) ? last?.[0] === code && last[1] === a && last[2]! + b <= 64
    : code === SUPPLY && last?.[0] === SUPPLY && last[1]! + a <= D.MAX_SUPPLIES;
  if (!merge && optional(code) && r.tape.length >= MAX_DECISIONS - RESERVED) return false;
  if (!merge && r.tape.length >= MAX_DECISIONS) return false;
  if (!perform(r, code, a, b)) return false;
  if (merge) last![arity] = last![arity]! + (arity === 2 ? b : a);
  else r.tape.push([code, a, b].slice(0, 1 + arity));
  return true;
}

/** What the server is told: how far the caravan came. */
export function reached(r: Run): number { return r.path.length; }
