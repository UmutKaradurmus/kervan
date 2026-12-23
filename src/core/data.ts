/** The world: goods, towns, companions. Texts live in ui/, pictures in render/. */
export const GOODS = ['silk', 'spice', 'tea', 'porcelain', 'glass', 'carpet', 'tack', 'lapis'] as const;
export type GoodId = typeof GOODS[number];
export const BASE_PRICE: readonly number[] = [84, 50, 22, 58, 28, 44, 32, 72];
const SILK = 0, SPICE = 1, TEA = 2, PORCELAIN = 3, GLASS = 4, CARPET = 5, TACK = 6, LAPIS = 7;

export interface Town {
  id: string;
  /** Column on the way east, 0..LAST_COLUMN. */
  col: number;
  /** Position on the painted map, 0..1. */
  x: number;
  y: number;
  makes: readonly number[];
  craves: readonly number[];
  /** Gold per day of supplies. */
  water: number;
}
const t = (id: string, col: number, x: number, y: number, makes: number[], craves: number[], water = 2): Town => ({ id, col, x, y, makes, craves, water });

export const TOWNS: readonly Town[] = [
  t('trabzon', 0, .03, .28, [TACK, GLASS], [SPICE, SILK]),
  t('erzurum', 1, .12, .46, [TACK, TEA], [GLASS, CARPET]),
  t('tiflis', 1, .14, .14, [GLASS, CARPET], [TACK, SPICE]),
  t('tabriz', 2, .22, .34, [CARPET, GLASS], [TEA, PORCELAIN]),
  t('hamadan', 2, .24, .70, [TACK, CARPET], [GLASS, SPICE]),
  t('rey', 3, .34, .50, [PORCELAIN, CARPET], [TACK, LAPIS], 3),
  t('nishapur', 3, .39, .24, [SPICE, PORCELAIN], [GLASS, CARPET], 3),
  t('merv', 4, .48, .34, [SILK, SPICE], [GLASS, LAPIS], 3),
  t('herat', 4, .47, .66, [LAPIS, GLASS], [CARPET, TEA]),
  t('bukhara', 5, .57, .24, [CARPET, SPICE], [PORCELAIN, GLASS]),
  t('samarkand', 5, .59, .52, [LAPIS, PORCELAIN], [TACK, SILK]),
  t('kashgar', 6, .68, .32, [TEA, TACK], [CARPET, LAPIS]),
  t('yarkand', 6, .69, .68, [LAPIS, SPICE], [SILK, PORCELAIN]),
  t('turfan', 7, .78, .20, [SPICE, SILK], [GLASS, TACK], 3),
  t('hotan', 7, .79, .62, [SILK, CARPET], [LAPIS, TEA], 3),
  t('dunhuang', 8, .87, .38, [TEA, PORCELAIN], [CARPET, LAPIS], 3),
  t('changan', 9, .97, .52, [SILK, TEA], [GLASS, LAPIS, TACK, SPICE]),
];
export const LAST_COLUMN = 9;
export const CHANGAN = TOWNS.length - 1;

export const COMPANIONS = ['interpreter', 'falconer', 'healer', 'storyteller', 'scout'] as const;
export type CompanionId = typeof COMPANIONS[number];
export const COMPANION_PRICE: readonly number[] = [110, 80, 100, 70, 95];
export const INTERPRETER = 0, FALCONER = 1, HEALER = 2, STORYTELLER = 3, SCOUT = 4;

export type RoadKind = 'desert' | 'valley' | 'pass';
export const ROAD_KINDS: readonly RoadKind[] = ['desert', 'valley', 'pass'];

export const SEASON_DAYS = 120;
export const START_GOLD = 420;
export const START_CAMELS = 3;
export const START_SUPPLIES = 12;
export const START_MORALE = 70;
export const LOADS_PER_CAMEL = 4;
export const MAX_CAMELS = 8;
export const MAX_SUPPLIES = 30;
export const MAX_GUARDS = 4;
export const MAX_COMPANIONS = 3;
export const CAMEL_PRICE = 110;
export const CAMEL_SELL = 60;
export const GUARD_PRICE = 45;
export const GUARD_WAGE = 8;
export const REST_PRICE = 12;
/** What the people can carry when no camel is left. */
export const FOOT_LOADS = 3;
/** Lodging and fodder at every town reached: a base and so much per camel. */
export const LODGING = 25;
export const LODGING_CAMEL = 6;
