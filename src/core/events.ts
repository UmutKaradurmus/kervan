/** The road's library of happenings: rules only. Every sentence about them is in ui/story-*.ts. */
import { FALCONER, HEALER, INTERPRETER, SCOUT, STORYTELLER } from './data';

export interface Fx {
  gold?: number;
  /** Days of water and food. */
  food?: number;
  days?: number;
  camels?: number;
  morale?: number;
  guard?: number;
  /** Tales worth telling at the end; each is worth points. */
  tales?: number;
  /** Loads of cargo, taken from (negative) whatever there is most of. */
  cargo?: number;
  /** A given good: [good index, loads]. */
  good?: readonly [number, number];
  flag?: string;
}
export interface Choice {
  /** Paid up front; the choice is closed when it cannot be paid. */
  cost?: { gold?: number; food?: number; good?: readonly [number, number] };
  /** Needs at least one guard. */
  guarded?: boolean;
  /** Chance of the good outcome; certain when absent. */
  p?: number;
  guard?: number;
  morale?: number;
  with?: Partial<Record<number, number>>;
  ok: Fx;
  no?: Fx;
}
export type Picture = 'bandits' | 'storm' | 'snow' | 'camp' | 'stranger' | 'merchant' | 'water' | 'ruin' | 'river' | 'animal' | 'gate' | 'music' | 'stars' | 'feast';
export interface Happening {
  id: string;
  pic: Picture;
  /** Road kinds it can happen on: d, v, p. */
  on: string;
  /** First and last column of the leg's start. */
  from: number;
  to: number;
  /** Only after this flag was raised; such returns are preferred over chance meetings. */
  after?: string;
  /** Only with this good in the packs. */
  carrying?: number;
  choices: readonly Choice[];
}

const ALL = 'dvp';
const e = (id: string, pic: Picture, on: string, from: number, to: number, choices: Choice[], extra?: Partial<Happening>): Happening => ({ id, pic, on, from, to, choices, ...extra });

export const EVENTS: readonly Happening[] = [
  // Meetings that come back later.
  e('hurtMerchant', 'stranger', ALL, 1, 5, [
    { cost: { food: 2 }, ok: { days: 1, tales: 1, morale: 4, flag: 'merchant' } },
    { ok: { morale: -4 } },
  ]),
  e('merchantReturns', 'merchant', ALL, 4, 8, [
    { ok: { gold: 260, tales: 2, morale: 8 } },
    { ok: { camels: 1, tales: 2, morale: 8 } },
  ], { after: 'merchant' }),
  e('letter', 'stranger', ALL, 0, 3, [
    { ok: { flag: 'letter', morale: 2 } },
    { ok: {} },
  ]),
  e('letterHome', 'feast', ALL, 2, 7, [
    { ok: { days: 1, gold: 90, morale: 12, tales: 2, food: 3 } },
    { ok: { morale: -6 } },
  ], { after: 'letter' }),
  e('dog', 'animal', ALL, 0, 4, [
    { cost: { food: 1 }, ok: { flag: 'dog', morale: 6, tales: 1 } },
    { ok: {} },
  ]),
  e('dogBarks', 'camp', ALL, 1, 8, [
    { ok: { morale: 6, tales: 1, gold: 45 } },
    { p: .6, ok: { morale: 2 }, no: { gold: -80, cargo: -2, morale: -6 } },
  ], { after: 'dog' }),
  e('youngRider', 'stranger', ALL, 1, 5, [
    { cost: { food: 2 }, ok: { flag: 'rider', days: 1, tales: 1 } },
    { ok: { morale: -3 } },
  ]),
  e('riderFather', 'bandits', ALL, 3, 8, [
    { ok: { guard: 1, morale: 8, tales: 2 } },
    { ok: { gold: 140, tales: 1 } },
  ], { after: 'rider' }),
  e('astronomer', 'stars', ALL, 0, 5, [
    { cost: { food: 2 }, ok: { flag: 'stars', tales: 1, morale: 4 } },
    { ok: {} },
  ]),
  e('starRoad', 'stars', 'dp', 2, 8, [
    { p: .85, ok: { days: -3, tales: 2, morale: 6 }, no: { days: 1 } },
    { ok: { morale: 2 } },
  ], { after: 'stars' }),
  e('musician', 'music', ALL, 0, 5, [
    { cost: { gold: 40 }, ok: { flag: 'oud', morale: 4 } },
    { cost: { gold: 10 }, ok: { morale: 8 } },
    { ok: {} },
  ]),
  e('musicianReturns', 'music', ALL, 3, 8, [
    { ok: { gold: 110, morale: 16, tales: 2 } },
    { cost: { food: 3 }, ok: { morale: 28, tales: 3 } },
  ], { after: 'oud' }),
  e('falconChick', 'animal', 'vp', 1, 5, [
    { cost: { food: 1 }, ok: { flag: 'falcon', tales: 1, morale: 3 } },
    { ok: {} },
  ]),
  e('falconGrown', 'animal', ALL, 3, 8, [
    { ok: { food: 8, morale: 8, tales: 1 } },
    { ok: { gold: 120, morale: -4 } },
  ], { after: 'falcon' }),

  // Danger.
  e('bandits', 'bandits', ALL, 1, 8, [
    { cost: { gold: 60 }, ok: {} },
    { p: .3, guard: .2, ok: { gold: 50, morale: 10, tales: 1 }, no: { gold: -110, cargo: -3, morale: -12 } },
    { p: .6, with: { [SCOUT]: .25 }, ok: { days: 1 }, no: { camels: -1, days: 1, morale: -6 } },
  ]),
  e('nightThieves', 'camp', ALL, 0, 8, [
    { ok: { morale: -5 } },
    { guarded: true, ok: { morale: 4 } },
    { p: .55, with: { [SCOUT]: .2 }, ok: { morale: 4 }, no: { gold: -65, cargo: -2, morale: -5 } },
  ]),
  e('wolves', 'animal', 'p', 0, 8, [
    { p: .6, guard: .14, ok: { morale: 5 }, no: { camels: -1, morale: -8 } },
    { cost: { food: 4 }, ok: {} },
  ]),
  e('sandstorm', 'storm', 'd', 0, 8, [
    { cost: { food: 2 }, ok: { days: 2 } },
    { p: .45, with: { [SCOUT]: .35 }, ok: { morale: 4 }, no: { camels: -1, food: -3, morale: -8 } },
    { p: .7, ok: { days: 1 }, no: { days: 1, cargo: -2, morale: -6 } },
  ]),
  e('mirage', 'water', 'd', 0, 8, [
    { p: .25, with: { [SCOUT]: .4 }, ok: { food: 7, tales: 1 }, no: { food: -3, days: 1, morale: -5 } },
    { ok: { morale: -2 } },
  ]),
  e('snow', 'snow', 'p', 0, 8, [
    { ok: { days: 3, food: -2 } },
    { p: .45, with: { [SCOUT]: .3 }, morale: .002, ok: { morale: 6 }, no: { camels: -1, morale: -10, days: 1 } },
    { cost: { gold: 40 }, ok: { days: 1 } },
  ]),
  e('rockfall', 'snow', 'p', 0, 8, [
    { ok: { days: 1, morale: -5 } },
    { ok: { days: 3 } },
  ]),
  e('flood', 'river', 'v', 0, 8, [
    { ok: { days: 3 } },
    { cost: { gold: 35 }, ok: { days: 1 } },
    { p: .45, with: { [SCOUT]: .25 }, ok: {}, no: { cargo: -4, morale: -6 } },
  ]),
  e('oldBridge', 'river', 'vp', 0, 8, [
    { cost: { gold: 25 }, ok: {} },
    { p: .65, ok: { morale: 3 }, no: { cargo: -3, days: 1 } },
  ]),
  e('sickness', 'camp', ALL, 1, 8, [
    { ok: { days: 3, food: -2, morale: 4 } },
    { p: .4, with: { [HEALER]: .55 }, ok: { morale: 5 }, no: { morale: -18, days: 1 } },
  ]),
  e('lameCamel', 'animal', ALL, 1, 8, [
    { ok: { days: 2, food: -1 } },
    { p: .45, with: { [HEALER]: .45 }, ok: { morale: 3 }, no: { camels: -1, morale: -5 } },
    { ok: { camels: -1, gold: 75 } },
  ]),

  // People on the road.
  e('toll', 'gate', ALL, 2, 8, [
    { cost: { gold: 40 }, ok: {} },
    { p: .4, with: { [INTERPRETER]: .45 }, ok: { morale: 6 }, no: { gold: -80, days: 1 } },
    { ok: { days: 3, morale: -4 } },
  ]),
  e('pilgrims', 'stranger', ALL, 0, 8, [
    { cost: { food: 3 }, ok: { morale: 10, tales: 1 } },
    { cost: { food: 3 }, ok: { gold: 45, morale: -3 } },
    { ok: {} },
  ]),
  e('potter', 'merchant', 'vp', 0, 7, [
    { ok: { days: 1, good: [3, 2], morale: 3 } },
    { cost: { gold: 45 }, ok: { good: [3, 3] } },
    { ok: {} },
  ]),
  e('silkOffer', 'merchant', ALL, 2, 7, [
    { cost: { gold: 110 }, p: .65, with: { [INTERPRETER]: .3 }, ok: { good: [0, 3] }, no: { morale: -6 } },
    { ok: {} },
  ]),
  e('rival', 'merchant', ALL, 1, 7, [
    { p: .35, morale: .004, with: { [SCOUT]: .2 }, ok: { gold: 90, morale: 8, days: -1 }, no: { food: -3, morale: -5 } },
    { ok: { morale: 5, days: 1 } },
    { ok: { morale: -2 } },
  ]),
  e('lostChild', 'stranger', ALL, 0, 8, [
    { ok: { days: 2, morale: 12, gold: 40, tales: 2 } },
    { cost: { gold: 20 }, ok: { morale: -2 } },
  ]),
  e('envoy', 'gate', ALL, 4, 7, [
    { cost: { food: 2 }, ok: { days: 2, gold: 150, tales: 2 } },
    { ok: {} },
  ]),
  e('riddle', 'camp', ALL, 1, 8, [
    { p: .4, with: { [INTERPRETER]: .25, [STORYTELLER]: .35 }, ok: { gold: 80, tales: 1, morale: 5 }, no: { gold: -20, morale: -3 } },
    { ok: {} },
  ]),

  // Trouble with the packs.
  e('moths', 'camp', ALL, 1, 8, [
    { ok: { days: 1 } },
    { p: .35, ok: {}, no: { good: [5, -2] } },
  ], { carrying: 5 }),
  e('crackedGlass', 'camp', ALL, 1, 8, [
    { cost: { food: 2 }, ok: {} },
    { p: .5, ok: {}, no: { good: [4, -3] } },
  ], { carrying: 4 }),
  e('dampSpice', 'river', 'vp', 1, 8, [
    { ok: { days: 1 } },
    { p: .45, ok: {}, no: { good: [1, -2] } },
  ], { carrying: 1 }),

  // Evenings and small wonders.
  e('quarrel', 'camp', ALL, 0, 8, [
    { p: .5, with: { [STORYTELLER]: .4 }, morale: .002, ok: { morale: 10 }, no: { morale: -10 } },
    { cost: { food: 3 }, ok: { morale: 9 } },
    { ok: { morale: -7 } },
  ]),
  e('campTale', 'camp', ALL, 0, 8, [
    { cost: { food: 1 }, ok: { morale: 9, tales: 1 } },
    { ok: { morale: 3 } },
  ]),
  e('eclipse', 'stars', ALL, 2, 8, [
    { p: .5, with: { [STORYTELLER]: .35, [INTERPRETER]: .1 }, ok: { morale: 10, tales: 2 }, no: { morale: -11 } },
    { ok: { days: 1, tales: 1 } },
  ]),
  e('cranes', 'water', 'vp', 0, 8, [
    { ok: { days: 1, morale: 11, tales: 1 } },
    { ok: {} },
  ]),
  e('camelCalf', 'animal', ALL, 1, 7, [
    { cost: { food: 3 }, ok: { morale: 13, tales: 1, days: 1 } },
    { ok: { gold: 55, morale: -2 } },
  ]),
  e('well', 'water', 'd', 0, 8, [
    { p: .7, with: { [HEALER]: .2 }, ok: { food: 6 }, no: { food: 1, morale: -9 } },
    { cost: { gold: 18 }, ok: { food: 6 } },
    { ok: {} },
  ]),
  e('oasis', 'water', 'd', 0, 8, [
    { ok: { days: 1, food: 6, morale: 9 } },
    { cost: { food: 2 }, ok: { gold: 65 } },
    { ok: {} },
  ]),
  e('ruin', 'ruin', 'dv', 0, 8, [
    { p: .55, with: { [SCOUT]: .15 }, ok: { gold: 120, days: 1, tales: 1 }, no: { days: 1, morale: -7 } },
    { ok: {} },
  ]),
  e('shepherd', 'animal', 'vp', 0, 8, [
    { cost: { gold: 14 }, ok: { food: 5 } },
    { ok: { days: 1, morale: 8, food: 2 } },
    { ok: {} },
  ]),
  e('hermit', 'ruin', 'p', 0, 8, [
    { cost: { food: 2 }, ok: { morale: 10, tales: 1 } },
    { p: .75, with: { [INTERPRETER]: .25 }, ok: { days: -2, tales: 1 }, no: { days: 1 } },
  ]),
  e('harvest', 'feast', 'v', 0, 8, [
    { cost: { gold: 22 }, ok: { days: 1, morale: 15, tales: 1 } },
    { cost: { food: 4 }, ok: { gold: 70 } },
    { ok: {} },
  ]),
  e('horseRace', 'feast', 'v', 1, 8, [
    { cost: { gold: 50 }, p: .45, with: { [SCOUT]: .15 }, ok: { gold: 135, morale: 8, tales: 1 }, no: { morale: -3 } },
    { ok: { morale: 5 } },
  ]),
  e('hawking', 'animal', 'dv', 0, 8, [
    { p: .5, with: { [FALCONER]: .45 }, ok: { food: 6, morale: 5 }, no: { days: 1, morale: -2 } },
    { ok: {} },
  ]),
  e('jadeRiver', 'river', ALL, 6, 8, [
    { p: .5, ok: { days: 1, gold: 120, tales: 1 }, no: { days: 1, morale: -3 } },
    { ok: {} },
  ]),
  e('frontier', 'gate', ALL, 8, 8, [
    { cost: { good: [7, 1] }, ok: { gold: 190, tales: 1, morale: 8 } },
    { ok: { days: 2 } },
    { p: .5, with: { [INTERPRETER]: .4 }, ok: { tales: 1, morale: 6 }, no: { days: 3, gold: -40 } },
  ]),
];

export const EVENT_INDEX: ReadonlyMap<string, number> = new Map(EVENTS.map((h, i) => [h.id, i]));
