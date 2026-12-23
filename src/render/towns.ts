/** Seventeen pages of the album: one miniature for every town, each with something no other town has. */
import { type G, P, arch, blossomTree, circle, crag, cypress, ellipse, fill, palm, poly, poplar, rand, rect, shade, star, stroke, water } from './paint';
import { banner, bricks, cityWall, dome, door, eaves, hall, house, lattice, merlons, minaret, pagoda, portal, stall, tiles, vine } from './build';
import { clouds, ground, ridge, road, sky, sow, type Time } from './scenery';
import { person, type Dress } from './figures';

/** Where animated touches go, in scene units. */
export interface Life {
  time: Time;
  smoke: [number, number][];
  birds: boolean;
  shimmer: [number, number, number][];
  lamps: [number, number][];
}

interface Spec {
  time: Time;
  field: string;
  rocks: readonly string[];
  wall: string;
  houses: readonly string[];
  snowy?: boolean;
  petals?: readonly string[];
}

const SPECS: readonly Spec[] = [
  { time: 'dawn', field: '#a9bd78', rocks: [P.lilac, '#8fae9a', '#d9a39a'], wall: '#d9c7a4', houses: ['#f3e3c2', '#e2b496', '#cfd6c0'] }, // trabzon
  { time: 'day', field: '#c7c58a', rocks: ['#a7b4c4', P.lilac, '#c9b7a0'], wall: '#c9a27c', houses: ['#e6cfa8', '#d8ab86', '#f0e0bd'], snowy: true }, // erzurum
  { time: 'dawn', field: '#b4c07e', rocks: ['#8fae9a', '#d9a39a', '#c9b06f'], wall: '#cf9a72', houses: ['#f0d9b5', '#d98c6f', '#e8c99a'] }, // tiflis
  { time: 'day', field: '#cfc58c', rocks: ['#d9a39a', P.lilac, '#e3b77a'], wall: '#d5a878', houses: ['#efdcb4', '#d9b08a', '#e9cfa0'] }, // tabriz
  { time: 'dusk', field: '#c3b274', rocks: ['#b59bb8', '#d9a39a', '#9fb39a'], wall: '#d8b184', houses: ['#efd8ae', '#d7a47c', '#e6c592'] }, // hamadan
  { time: 'day', field: '#ddc58a', rocks: ['#e3b77a', '#d9a39a', '#c9b7a0'], wall: '#c98f62', houses: ['#e9c99a', '#cf9b72', '#f0dcb0'] }, // rey
  { time: 'dawn', field: '#c4c482', rocks: ['#6fb0aa', '#b59bb8', '#9fc0b0'], wall: '#d6b68a', houses: ['#efe0bc', '#d9ab84', '#cfd8c4'] }, // nishapur
  { time: 'dusk', field: '#d8bb7c', rocks: ['#e0a878', '#c98f8f', '#d9b56a'], wall: '#cf9f70', houses: ['#ecd09e', '#d59a72', '#f2deb4'] }, // merv
  { time: 'day', field: '#bfc27e', rocks: ['#c9b06f', '#9fb39a', '#d9a39a'], wall: '#cda576', houses: ['#ecd9b0', '#d7a680', '#e3c38e'] }, // herat
  { time: 'dawn', field: '#dcc68c', rocks: ['#e3b77a', '#d9a39a', '#b59bb8'], wall: '#cb9563', houses: ['#e9c592', '#d2a070', '#f1dbad'] }, // bukhara
  { time: 'day', field: '#c9c688', rocks: ['#b59bb8', '#8fae9a', '#d9a39a'], wall: '#d3ae80', houses: ['#eedfbb', '#dcae86', '#cddbd0'] }, // samarkand
  { time: 'dusk', field: '#d2bc7e', rocks: ['#c98f8f', '#b59bb8', '#d9b56a'], wall: '#cf9c68', houses: ['#efcf8c', '#d9a46c', '#f0ddb0'], snowy: true }, // kashgar
  { time: 'day', field: '#aebf72', rocks: ['#c9b06f', '#b59bb8', '#d9a39a'], wall: '#cda074', houses: ['#e8cc9a', '#d4a076', '#f0dcae'], petals: [P.vermilion, P.white] }, // yarkand
  { time: 'day', field: '#dfc084', rocks: ['#c4452d', '#d96a3c', '#b8503a'], wall: '#c9925e', houses: ['#e6c28c', '#cf9a68', '#efd6a4'] }, // turfan
  { time: 'dawn', field: '#c8c690', rocks: ['#8fae9a', '#b59bb8', '#d9c29a'], wall: '#d2aa7c', houses: ['#eedab0', '#d6a77e', '#dfe0c4'], snowy: true }, // hotan
  { time: 'dusk', field: '#e8c47e', rocks: ['#e0a02c', '#d99a58', '#e3b36a'], wall: '#cc9a62', houses: ['#ecc88e', '#d59f68', '#f0d8a4'], petals: [] }, // dunhuang
  { time: 'day', field: '#bcc485', rocks: ['#6fb0aa', '#8fae9a', '#b59bb8'], wall: '#b9b09c', houses: ['#f0e2c2', '#d97d63', '#e9cf9c'], petals: [P.rose, P.white] }, // changan
];

const townsfolk: readonly Dress[] = [
  { coat: P.vermilion, hat: 'turban', hatColor: P.white, beard: '#4a362c' },
  { coat: P.lapis, hat: 'turban', hatColor: P.saffron },
  { coat: P.leaf, hat: 'cap', hatColor: P.vermilion, beard: '#d9d0c0' },
  { coat: P.rose, hat: 'scarf', hatColor: P.turquoise },
  { coat: P.turquoise, hat: 'scarf', hatColor: P.vermilion },
];
const chinaFolk: readonly Dress[] = [
  { coat: P.vermilion, hat: 'official', hatColor: P.ink }, { coat: P.turquoise, hat: 'cap', hatColor: P.ink, beard: '#4a362c' },
  { coat: P.rose, hat: 'scarf', hatColor: P.white }, { coat: P.lapis, hat: 'straw', hatColor: '#d9b56a' },
];

function ship(g: G, x: number, y: number, s: number): void {
  g.save(); g.translate(x, y); g.scale(s, s);
  stroke(g, [0, -4, 0, -44], P.wood, 1.6);
  g.beginPath(); g.moveTo(1, -42); g.quadraticCurveTo(24, -28, 3, -12); g.quadraticCurveTo(8, -27, 1, -42); fill(g, P.white, 1);
  stroke(g, [4, -34, 13, -28], P.vermilion, 2);
  poly(g, [0, -44, 9, -41.5, 0, -39], P.vermilion, .6);
  g.beginPath(); g.moveTo(-22, -10); g.quadraticCurveTo(-14, 6, 0, 5); g.quadraticCurveTo(16, 4, 24, -12); g.quadraticCurveTo(12, -4, -22, -10); fill(g, '#8a5a37', 1);
  tiles(g, -15, -5, 30, 5, P.lapis);
  g.restore();
}

function lion(g: G, x: number, base: number): void {
  const c = '#c9b394';
  rect(g, x - 40, base - 18, 80, 18, P.stone, 1); tiles(g, x - 40, base - 14, 80, 9, P.lapis);
  g.beginPath();
  g.moveTo(x - 32, base - 18); g.quadraticCurveTo(x - 40, base - 46, x - 14, base - 46); g.quadraticCurveTo(x + 2, base - 44, x + 8, base - 58);
  g.quadraticCurveTo(x + 30, base - 66, x + 34, base - 46); g.quadraticCurveTo(x + 36, base - 34, x + 24, base - 34); g.lineTo(x + 30, base - 18); g.closePath();
  fill(g, c, 1.2);
  for (let i = 0; i < 11; i++) { const a = 2.3 + i * .42; g.beginPath(); g.arc(x + 19 + Math.cos(a) * 14, base - 46 + Math.sin(a) * 13, 4.6, a - 1.6, a + 1.6); g.strokeStyle = shade(c, -.45); g.lineWidth = 1; g.stroke(); }
  circle(g, x + 27, base - 49, 1.3, P.ink); stroke(g, [x + 33, base - 44, x + 26, base - 40], P.ink, 1);
  ellipse(g, x + 26, base - 20, 9, 4, c, 1); ellipse(g, x - 22, base - 20, 11, 4.5, c, 1);
  stroke(g, [x - 33, base - 24, x - 48, base - 30, x - 44, base - 48], shade(c, -.2), 3);
}

/** A rank of houses with trees between, leaving `clear` around the middle for the landmark. */
function quarter(g: G, w: number, base: number, spec: Spec, seed: number, clear: number, tall: number, life: Life): void {
  const r = rand(seed);
  let x = 6 + r() * 12;
  let k = 0;
  while (x < w) {
    const hw = 30 + r() * 22;
    const cx = x + hw / 2;
    if (Math.abs(cx - w / 2) > clear + hw / 2) {
      const hh = 26 + r() * tall;
      house(g, cx, base + r() * 4, hw, hh, spec.houses[Math.floor(r() * spec.houses.length)]!, seed + k * 7, spec.time === 'dusk');
      if (r() < .18) life.smoke.push([cx + hw * .2, base - hh - 14]);
    }
    x += hw + (r() < .4 ? 14 + r() * 8 : 1);
    if (r() < .4) cypress(g, x - 6, base + 3, 44 + r() * 30, seed + k);
    k++;
  }
}

function crowd(g: G, w: number, base: number, seed: number, folk: readonly Dress[], n: number): void {
  const r = rand(seed);
  for (let i = 0; i < n; i++) {
    g.save();
    g.translate(18 + r() * (w - 36), base + r() * 5);
    g.scale(r() < .5 ? -.72 : .72, .72);
    person(g, folk[Math.floor(r() * folk.length)]!, r() < .25 ? 'wave' : r() < .4 ? 'staff' : 'stand');
    g.restore();
  }
}

type Landmark = (g: G, w: number, c: number, life: Life) => void;

const LANDMARKS: readonly Landmark[] = [
  // Trabzon: the harbour under the castle.
  (g, _w, c, life) => {
    crag(g, c + 62, 196, 170, 112, '#8fae9a', 3);
    cityWall(g, c + 14, c + 116, 132, 26, '#d9c7a4', null, 4);
    house(g, c + 46, 108, 30, 34, '#f3e3c2', 6); house(g, c + 82, 106, 28, 46, '#e2b496', 9);
    dome(g, c + 62, 106, 13, P.brick, false, 16); cypress(g, c + 108, 110, 40, 3); cypress(g, c + 24, 112, 34, 5);
    g.save();
    g.beginPath(); g.moveTo(-5, 176); g.quadraticCurveTo(c * .5, 164, c + 2, 176); g.bezierCurveTo(c + 40, 186, c - 4, 206, c + 26, 224); g.lineTo(-5, 224); g.closePath();
    g.clip(); water(g, -5, 164, c + 40, 62, 11, '#3f7397'); g.restore();
    stroke(g, [-5, 176, c * .5, 164, c + 2, 176], P.ink, 1.2); stroke(g, [c + 2, 176, c + 40, 186, c - 4, 206, c + 26, 224], '#e6cf9c', 4);
    ship(g, c * .34, 204, 1.25); ship(g, c * .78, 190, .8);
    life.shimmer.push([c * .5, 200, c * .8]);
    for (let x = c + 20; x < c + 34; x += 8) stroke(g, [x, 222, x, 196], P.wood, 3);
    rect(g, c * .55, 217, c * .6, 7, P.wood, 1);
  },
  // Erzurum: the school with twin minarets.
  (g, _w, c) => {
    minaret(g, c - 34, 188, 112, 19, P.brick); minaret(g, c + 34, 188, 112, 19, P.brick);
    portal(g, c, 204, 76, 98, '#d8b58c', P.brick);
    for (const s of [-1, 1]) { rect(g, c + s * 62 - 22, 162, 44, 42, '#cfa47c', 1); for (let i = -1; i <= 1; i += 2) lattice(g, c + s * 62 + i * 10, 196, 11, 22); merlons(g, c + s * 62 - 22, 162, 44, '#cfa47c'); }
    dome(g, c + 96, 204, 17, '#b9783f', false, 20);
  },
  // Tiflis: balconies over the river and the round brick baths.
  (g, w, c, life) => {
    for (const [x, b, h, col] of [[c - 78, 160, 52, '#f0d9b5'], [c - 24, 146, 58, '#d98c6f'], [c + 34, 154, 62, '#e8c99a'], [c + 88, 162, 48, '#cfd6c0']] as const) {
      rect(g, x - 26, b - h, 52, h, col, 1);
      poly(g, [x - 32, b - h, x, b - h - 20, x + 32, b - h], P.vermilion, 1);
      for (let i = -1; i <= 1; i++) lattice(g, x + i * 14, b - h + 22, 9, 15);
      rect(g, x - 31, b - 22, 62, 4, P.wood, .9);
      for (let i = -5; i <= 5; i++) stroke(g, [x + i * 5.6, b - 30, x + i * 5.6, b - 20], P.wood, 1.3);
      stroke(g, [x - 31, b - 30, x + 31, b - 30], P.wood, 2);
    }
    water(g, -5, 178, w + 10, 26, 8, '#5f9a9e'); life.shimmer.push([c, 192, w * .8]);
    for (const [x, rr] of [[c - 52, 17], [c - 20, 21], [c + 14, 15]] as const) { rect(g, x - rr, 204, rr * 2, 12, P.brick, 1); g.beginPath(); g.ellipse(x, 204, rr, rr * .7, 0, Math.PI, 0); fill(g, '#cf8a62', 1); circle(g, x, 204 - rr * .72, 3, P.goldHi, .8); life.smoke.push([x, 196 - rr]); }
    g.beginPath(); g.moveTo(c + 46, 208); g.quadraticCurveTo(c + 82, 150, c + 118, 208); g.lineTo(c + 106, 208); g.quadraticCurveTo(c + 82, 172, c + 58, 208); g.closePath(); fill(g, '#c9a27c', 1.2);
    stroke(g, [c + 48, 202, c + 82, 170, c + 116, 202], P.wood, 1.4);
  },
  // Tabriz: the gateway of the blue mosque.
  (g, _w, c) => {
    dome(g, c - 2, 136, 34, P.lapis, false, 28);
    portal(g, c, 204, 96, 108, '#e3c99c', P.lapis);
    for (const s of [-1, 1]) { minaret(g, c + s * 66, 204, 108, 14, '#e3c99c', P.lapis, .85); rect(g, c + s * 98 - 20, 164, 40, 40, '#2f6f9c', 1); tiles(g, c + s * 98 - 20, 168, 40, 8, P.lapis); lattice(g, c + s * 98, 202, 18, 28); merlons(g, c + s * 98 - 20, 164, 40, '#e3c99c'); }
  },
  // Hamadan: the stone lion above terraced gardens.
  (g, _w, c) => {
    for (const [y, half] of [[166, 70], [186, 100], [206, 130]] as const) { rect(g, c - half, y - 4, half * 2, 24, '#cfa878', 1); bricks(g, c - half, y - 4, half * 2, 24, '#cfa878', y); for (let x = c - half + 12; x < c + half - 6; x += 28) { if (Math.abs(x - c) > 34 || y > 166) cypress(g, x, y - 3, 26, x | 0, y === 186 ? P.leaf : P.moss); } }
    lion(g, c, 164);
    blossomTree(g, c - 96, 200, 60, 4, P.rose); blossomTree(g, c + 98, 200, 56, 8, P.white);
  },
  // Rey: the fluted tomb tower.
  (g, _w, c) => {
    const x = c, base = 204;
    poly(g, [x - 30, base, x - 27, base - 112, x + 27, base - 112, x + 30, base], P.brick, 1.2);
    for (let i = -4; i <= 4; i++) { poly(g, [x + i * 6.4 - 3, base - 2, x + i * 6 - 2.6, base - 110, x + i * 6, base - 112, x + i * 6 + 2.6, base - 110, x + i * 6.4 + 3, base - 2], i > 1 ? shade(P.brick, -.2) : shade(P.brick, i < -1 ? .2 : .06), .7); }
    tiles(g, x - 30, base - 126, 60, 14, P.lapis); tiles(g, x - 31, base - 40, 62, 8, shade(P.brick, -.3));
    merlons(g, x - 30, base - 126, 60, P.stone); door(g, x, base, 14, 30, P.turquoise);
    for (const s of [-1, 1]) { stall(g, c + s * 74, 206, 46, s < 0 ? P.turquoise : P.vermilion, 3 + s); dome(g, c + s * 122, 204, 16, P.turquoise, false, 24); }
  },
  // Nishapur: a garden pavilion by its pool, below the turquoise mountain.
  (g, _w, c, life) => {
    crag(g, c + 8, 168, 200, 110, '#3fa39a', 21);
    rect(g, c - 52, 128, 104, 56, '#efe0bc', 1);
    for (let i = -2; i <= 2; i++) { arch(g, c + i * 20, 184, 17, 44); fill(g, i ? P.deep : P.lapis, 1); }
    for (let i = -2; i <= 3; i++) rect(g, c + i * 20 - 11.5, 140, 3, 44, P.wood, .6);
    tiles(g, c - 52, 128, 104, 9, P.turquoise);
    dome(g, c, 128, 22, P.turquoise, true, 16); dome(g, c - 40, 128, 9, P.turquoise, false, 4); dome(g, c + 40, 128, 9, P.turquoise, false, 4);
    rect(g, c - 62, 190, 124, 24, P.stone, 1); water(g, c - 57, 193, 114, 18, 5, P.turquoise); life.shimmer.push([c, 202, 90]);
    for (const s of [-1, 1]) { cypress(g, c + s * 76, 210, 74, 9 + s); blossomTree(g, c + s * 104, 210, 56, 12 + s, P.white); }
  },
  // Merv: the sultan's great domed tomb.
  (g, _w, c) => {
    rect(g, c - 62, 122, 124, 82, '#d9a878', 1.2); bricks(g, c - 62, 122, 124, 82, '#d9a878', 2);
    for (let i = -4; i <= 4; i++) { arch(g, c + i * 13, 146, 10, 18); fill(g, '#5a3a2a', .8); }
    tiles(g, c - 62, 148, 124, 8, P.lapis);
    arch(g, c, 204, 44, 50); fill(g, P.goldHi, 1); door(g, c, 204, 26, 40, P.lapis);
    for (const s of [-1, 1]) { for (const d of [32, 50]) lattice(g, c + s * d, 196, 12, 30); dome(g, c + s * 52, 122, 9, '#c98f62', false, 12); }
    dome(g, c, 122, 40, P.turquoise, false, 20);
  },
  // Herat: five slender minarets and the citadel on its mound.
  (g, _w, c) => {
    crag(g, c + 56, 204, 150, 46, '#cfa878', 31);
    cityWall(g, c + 6, c + 110, 172, 34, '#c99a6a', null, 8);
    for (const x of [6, 58, 110]) { rect(g, c + x - 11, 122, 22, 50, '#d3a878', 1); merlons(g, c + x - 12, 122, 24, '#d3a878'); lattice(g, c + x, 146, 7, 12); }
    for (const [x, h] of [[-118, 96], [-92, 122], [-66, 104], [-40, 130], [-14, 92]] as const) minaret(g, c + x, 208, h, 11, '#d9b084', P.turquoise, .72);
    banner(g, c + 58, 98, P.turquoise);
  },
  // Bukhara: the great minaret and a school beside it.
  (g, _w, c) => {
    portal(g, c + 62, 204, 82, 82, '#e0bc88', '#c98f62');
    dome(g, c + 118, 176, 20, P.turquoise, false, 14); rect(g, c + 98, 176, 40, 28, '#d9ab78', 1);
    minaret(g, c - 30, 204, 146, 34, '#c98f5c', P.brick, .62);
    portal(g, c - 100, 204, 54, 62, '#e0bc88', P.lapis);
  },
  // Samarkand: ribbed blue domes over tall tiled walls.
  (g, _w, c) => {
    dome(g, c - 66, 136, 25, '#2a7f9a', true, 26); dome(g, c + 66, 136, 25, '#2a7f9a', true, 26); dome(g, c, 112, 35, '#1f8a93', true, 24);
    portal(g, c, 204, 70, 94, '#e6c896', P.lapis);
    for (const s of [-1, 1]) { rect(g, c + s * 66 - 30, 136, 60, 68, '#e0bd8a', 1); tiles(g, c + s * 66 - 30, 140, 60, 9, P.lapis); for (const d of [-14, 14]) { lattice(g, c + s * 66 + d, 172, 17, 24); lattice(g, c + s * 66 + d, 202, 17, 22); } minaret(g, c + s * 110, 204, 104, 15, '#e0bd8a', '#2a7f9a', .8); }
  },
  // Kashgar: the yellow mosque and the bazaar before it.
  (g, _w, c) => {
    rect(g, c - 70, 132, 140, 72, '#e8b93e', 1.2); tiles(g, c - 70, 138, 140, 8, P.moss, P.white, P.goldHi); merlons(g, c - 70, 132, 140, '#e8b93e');
    rect(g, c - 26, 112, 52, 92, '#f0c64c', 1.2); merlons(g, c - 26, 112, 52, '#f0c64c');
    arch(g, c, 190, 36, 62); fill(g, P.white, 1); door(g, c, 190, 18, 36, P.moss);
    for (const s of [-1, 1]) { for (const d of [40, 58]) { arch(g, c + s * d, 180, 13, 24); fill(g, P.white, .8); arch(g, c + s * d, 180, 8, 18); fill(g, P.moss, .7); } minaret(g, c + s * 80, 204, 92, 15, '#e8b93e', P.moss, .8); }
    stall(g, c - 104, 214, 44, P.vermilion, 3); stall(g, c - 48, 218, 44, P.turquoise, 5); stall(g, c + 56, 217, 48, P.saffron, 8); stall(g, c + 108, 212, 40, P.lapis, 2);
  },
  // Yarkand: a garden town of poplars and pomegranates.
  (g, w, c, life) => {
    for (let x = 14; x < w; x += 25) poplar(g, x, 160 + (x % 3) * 4, 76 + (x * 7 % 30), x | 0);
    house(g, c - 60, 188, 54, 40, '#e8cc9a', 3); house(g, c + 62, 184, 60, 46, '#d4a076', 11);
    cityWall(g, c - 36, c + 36, 196, 24, '#cda074', c, 4);
    dome(g, c, 154, 18, P.turquoise, false, 12);
    water(g, -5, 214, w + 10, 13, 2, '#5f9a9e'); life.shimmer.push([c, 220, w * .8]);
    for (const x of [-118, -76, 84, 122]) { blossomTree(g, c + x, 214, 52, x + 200, P.vermilion, P.moss); for (let i = 0; i < 5; i++) circle(g, c + x - 12 + i * 6, 184 + (i % 2) * 9, 2.8, P.vermilion, .7); }
  },
  // Turfan: the patterned tower, flame-red hills and vine arbours.
  (g, _w, c) => {
    for (let i = 0; i < 9; i++) { const x = c - 200 + i * 50; g.beginPath(); g.moveTo(x - 30, 160); g.quadraticCurveTo(x - 16, 100, x - 6, 116); g.quadraticCurveTo(x - 2, 66, x + 4, 90); g.quadraticCurveTo(x + 12, 72, x + 12, 110); g.quadraticCurveTo(x + 24, 98, x + 32, 160); g.closePath(); fill(g, i % 2 ? '#c9512f' : '#dd7a3a', 1); stroke(g, [x - 8, 154, x - 2, 120, x + 4, 100], '#8a2f22', 1); stroke(g, [x + 14, 154, x + 10, 134, x + 14, 118], '#8a2f22', 1); }
    minaret(g, c + 40, 204, 142, 40, '#d9ab72', '#c98f5c', .42);
    portal(g, c - 18, 204, 60, 72, '#e6c28c', '#c0764a');
    vine(g, c - 138, c - 58, 182, 4); vine(g, c + 72, c + 140, 186, 9);
  },
  // Hotan: the jade river, mulberries and silk drying.
  (g, w, c, life) => {
    for (const [x, col] of [[-86, '#eedab0'], [-30, '#d6a77e'], [30, '#dfe0c4'], [88, '#eedab0']] as const) house(g, c + x, 160 + (x % 4), 48, 34 + Math.abs(x) % 17, col, x + 120);
    for (const x of [-118, -56, 2, 62, 118]) blossomTree(g, c + x, 172, 50, x + 300, P.white, P.moss);
    water(g, -5, 180, w + 10, 36, 3, '#5aa593'); life.shimmer.push([c, 196, w * .85]);
    const r = rand(5);
    for (let i = 0; i < 40; i++) ellipse(g, r() * w, 182 + r() * 32, 2 + r() * 4, 1.5 + r() * 2, r() < .5 ? '#8fc7a4' : '#dbe8cf', .7);
    for (const s of [-1, 1]) { const x = c + s * 66; stroke(g, [x - 26, 232, x - 26, 194], P.wood, 2.4); stroke(g, [x + 26, 232, x + 26, 194], P.wood, 2.4); stroke(g, [x - 28, 196, x + 28, 196], P.wood, 2.4);
      [P.white, P.rose, P.goldHi, P.turquoise, P.white].forEach((col, i) => { g.beginPath(); g.moveTo(x - 22 + i * 11, 196); g.quadraticCurveTo(x - 27 + i * 11, 214, x - 20 + i * 11, 228); g.quadraticCurveTo(x - 14 + i * 11, 212, x - 16 + i * 11, 196); fill(g, col, .8); }); }
  },
  // Dunhuang: the painted caves and the crescent lake among the dunes.
  (g, w, c, life) => {
    for (const [x, hh, col] of [[c - 130, 96, '#e3a84a'], [c + 130, 116, '#d99a46'], [c - 40, 66, '#edbc62']] as const) { g.beginPath(); g.moveTo(x - 120, 180); g.quadraticCurveTo(x - 36, 180 - hh * .5, x, 180 - hh); g.quadraticCurveTo(x + 8, 180 - hh * .4, x + 110, 180); g.closePath(); fill(g, col, 1.1); g.beginPath(); g.moveTo(x, 180 - hh); g.quadraticCurveTo(x + 8, 180 - hh * .4, x + 110, 180); g.lineTo(x + 26, 180); g.quadraticCurveTo(x - 4, 180 - hh * .45, x, 180 - hh); g.fillStyle = 'rgba(120,60,20,.24)'; g.fill(); }
    crag(g, c + 70, 188, 140, 110, '#c9925e', 41);
    for (const [dx, dy] of [[34, 164], [52, 146], [104, 158], [96, 134], [40, 182], [112, 178]] as const) { arch(g, c + dx, dy, 11, 15); fill(g, '#4a2f22', .9); }
    hall(g, c + 72, 186, 40, 22, P.moss); hall(g, c + 72, 154, 34, 16, P.moss); hall(g, c + 72, 130, 26, 13, P.moss);
    g.beginPath(); g.moveTo(c - 142, 192); g.bezierCurveTo(c - 118, 244, c - 8, 246, c + 30, 192); g.bezierCurveTo(c - 6, 226, c - 108, 228, c - 142, 192); g.strokeStyle = '#8f9a52'; g.lineWidth = 7; g.stroke(); fill(g, '#3f86a0', 1.4);
    life.shimmer.push([c - 58, 226, 76]);
    
    pagoda(g, c - 58, 208, 3, 40, P.turquoise);
    poplar(g, c - 104, 208, 44, 2); poplar(g, c - 14, 208, 38, 5);
    palm(g, w - 16, 222, 60, 3);
  },
  // Chang'an: the great wall gate with its tiled towers, the pagoda behind.
  (g, w, c) => {
    pagoda(g, c - 112, 160, 5, 56, P.moss, '#e0bc88'); pagoda(g, c + 126, 158, 3, 38, P.turquoise);
    rect(g, -5, 158, w + 10, 48, '#b9b09c', 1.2); bricks(g, -5, 158, w + 10, 48, '#b9b09c', 6); merlons(g, -5, 158, w + 10, '#b9b09c');
    poly(g, [c - 84, 206, c - 74, 140, c + 74, 140, c + 84, 206], '#c9c0aa', 1.2); bricks(g, c - 76, 142, 150, 62, '#c9c0aa', 12); merlons(g, c - 74, 140, 148, '#c9c0aa');
    for (const d of [-44, 0, 44]) { arch(g, c + d, 206, d ? 24 : 34, d ? 36 : 48); fill(g, P.vermilion, 1); arch(g, c + d, 206, d ? 18 : 28, d ? 30 : 42); fill(g, '#5a2a20', .8); for (let y = 186; y < 204; y += 6) for (let k = -1; k <= 1; k++) circle(g, c + d + k * (d ? 4 : 7), y, .9, P.goldHi); }
    hall(g, c, 132, 118, 30, P.moss); hall(g, c, 84, 76, 20, P.moss);
    stroke(g, [c - 14, 62, c + 14, 62], P.gold, 3);
    for (const s of [-1, 1]) { banner(g, c + s * 72 - 4, 112, s < 0 ? P.saffron : P.vermilion); eaves(g, c + s * 146, 142, 34, 16, P.moss); rect(g, c + s * 146 - 14, 142, 28, 16, P.vermilion, 1); }
  },
];

export function paintTown(g: G, w: number, town: number): Life {
  const spec = SPECS[town]!;
  const life: Life = { time: spec.time, smoke: [], birds: true, shimmer: [], lamps: [] };
  const c = w / 2, seed = town * 101 + 7;
  sky(g, w, spec.time, seed);
  clouds(g, w, spec.time, seed);
  ridge(g, w, 134, 66, spec.rocks, seed, spec.snowy);
  ground(g, w, 136, spec.field, seed);
  const petals = spec.petals ?? [P.vermilion, P.white, P.saffron, P.rose];
  sow(g, w, 146, 236, P.moss, petals, seed, 27);
  const china = town === 16;
  if (town !== 12 && town !== 15 && town !== 14 && town !== 2) quarter(g, w, 168, spec, seed + 1, town === 6 || town === 4 ? 100 : 44, 30, life);
  LANDMARKS[town]!(g, w, c, life);
  if (town === 0) { house(g, w - 26, 214, 46, 40, '#e2b496', 33); blossomTree(g, w - 62, 222, 58, 9, P.white); }
  else if (town !== 16 && town !== 15 && town !== 12 && town !== 14) {
    // The nearer houses frame the sides.
    house(g, 20, 216, 42, 38, spec.houses[0]!, seed + 31, spec.time === 'dusk');
    house(g, w - 18, 212, 40, 46, spec.houses[1]!, seed + 37, spec.time === 'dusk');
    if (town % 3 === 0) palm(g, 52, 222, 74, seed); else if (town % 3 === 1) cypress(g, 50, 222, 72, seed); else blossomTree(g, 52, 224, 62, seed, P.rose);
    if (town % 2) cypress(g, w - 46, 224, 64, seed + 2); else blossomTree(g, w - 50, 224, 58, seed + 3, P.white);
  }
  road(g, w, spec.field === '#e8c47e' ? '#f2d79a' : '#e6cf9c', seed);
  crowd(g, w, 232, seed + 4, china ? chinaFolk : townsfolk, Math.round(w / 90));
  if (town === 15 || town === 7 || town === 9) for (let i = 0; i < 3; i++) star(g, c - 60 + i * 60, 232, 2, P.saffron);
  sow(g, w, 278, 302, P.moss, petals, seed + 8, 24);
  for (let i = 0; i < 3; i++) crag(g, i * w * .46 + 12, 310, 56, 26 + i % 2 * 10, spec.rocks[i % spec.rocks.length]!, seed + 50 + i);
  return life;
}
