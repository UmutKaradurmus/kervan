/** The open road: endless painted strips that slide past the walking caravan, and what is met on the way. */
import type { Picture, RoadKind } from '../core';
import { type G, P, arch, blossomTree, circle, cloud, crag, cypress, ellipse, fill, flower, palm, poly, poplar, rand, rect, shade, star, stroke, tuft, water } from './paint';
import { banner, dome, door, house, merlons, stall, tent, tiles } from './build';
import { H, type Time } from './scenery';
import { camel, dog, falcon, horse, person, bird, wolf } from './figures';

interface Look { field: string; far: readonly string[]; path: string; leaf: string }
export const LOOKS: Record<RoadKind, Look> = {
  desert: { field: '#e9c47c', far: ['#d99a58', '#e0a878', '#c98f8f', '#e3b36a'], path: '#f4dba2', leaf: '#8c8a4a' },
  valley: { field: '#b2bf74', far: ['#8fae9a', '#b59bb8', '#6fb0aa', '#d9a39a'], path: '#e6cf9c', leaf: P.moss },
  pass: { field: '#cdbfb2', far: ['#a9a3c4', '#8fa6b8', '#b59bb8', '#c9a6a0'], path: '#e4d8c4', leaf: '#6f8060' },
};

/** Far crags, `period` wide and seamless. */
export function farStrip(g: G, period: number, kind: RoadKind, snow: boolean, seed: number): void {
  const r = rand(seed);
  const look = LOOKS[kind];
  const tall = kind === 'pass' ? 104 : kind === 'desert' ? 46 : 70;
  for (let rank = 0; rank < 2; rank++) {
    const step = period / Math.round(period / 62);
    for (let i = 0; i * step < period - 1; i++) {
      const x = i * step + rank * 30 + r() * 18, h = tall * (rank ? .35 + r() * .35 : .55 + r() * .55), cw = 76 + r() * 56;
      const color = look.far[Math.floor(r() * look.far.length)]!, s = Math.floor(r() * 1e9);
      for (const d of [-period, 0, period]) {
        if (x + d < -cw || x + d > period + cw) continue;
        crag(g, x + d, 146 + rank * 10, cw, h, rank ? color : shade(color, .18), s, (snow || kind === 'pass') && !rank);
      }
    }
  }
}

export function midStrip(g: G, period: number, kind: RoadKind, snow: boolean, seed: number): void {
  const r = rand(seed + 1);
  const look = LOOKS[kind];
  const field = snow ? '#eae6e0' : look.field;
  const wave = (y: number, amp: number, n: number, color: string): void => {
    g.beginPath(); g.moveTo(0, y);
    const step = period / n;
    for (let i = 0; i < n; i++) g.quadraticCurveTo((i + .5) * step, y + (i % 2 ? amp : -amp), (i + 1) * step, y);
    g.lineTo(period, H); g.lineTo(0, H); g.closePath();
    fill(g, color);
    g.beginPath(); g.moveTo(0, y);
    for (let i = 0; i < n; i++) g.quadraticCurveTo((i + .5) * step, y + (i % 2 ? amp : -amp), (i + 1) * step, y);
    g.strokeStyle = shade(color, -.42); g.lineWidth = 1; g.stroke();
  };
  wave(150, 8, 8, field);
  if (kind === 'desert') {
    wave(168, 14, 6, shade(field, .16));
    wave(194, -12, 8, shade(field, -.07));
    wave(218, 9, 6, shade(field, .08));
    // Wind lines on the sand.
    for (let i = 0; i < period / 13; i++) {
      const x = r() * (period - 30), y = 160 + r() * 76;
      stroke(g, [x, y, x + 8 + r() * 8, y - 3, x + 18 + r() * 12, y], shade(field, -.2), .8);
    }
  }
  else wave(186, 7, 10, shade(field, .08));
  const spread = (n: number, draw: (x: number, i: number) => void): void => {
    for (let i = 0; i < n; i++) {
      const x = (i + r() * .7) * period / n, s = Math.floor(r() * 1e9);
      for (const d of [-period, 0, period]) if (x + d > -90 && x + d < period + 90) draw(x + d, s + i);
    }
  };
  const n = Math.round(period / 92);
  if (kind === 'valley') {
    water(g, 0, 200, period, 12, 3);
    spread(n, (x, i) => {
      if (i % 3 === 0) { house(g, x, 184, 32, 28, '#f0dcae', i); poplar(g, x + 24, 186, 52, i); }
      else if (i % 3 === 1) { blossomTree(g, x, 196, 64 + i % 20, i, i % 2 ? P.white : P.rose); }
      else { cypress(g, x, 194, 70 + i % 26, i); blossomTree(g, x + 26, 198, 46, i + 3, P.rose); }
    });
  } else if (kind === 'desert') {
    spread(n - 1, (x, i) => {
      if (i % 4 === 0) { water(g, x - 34, 190, 68, 8, i); palm(g, x - 18, 194, 56, i); palm(g, x + 16, 192, 42, i + 1); }
      else if (i % 4 === 1) crag(g, x, 202, 46, 30, '#d99a58', i);
      else if (i % 4 === 2) {
        // A far caravanserai with its dome.
        rect(g, x - 34, 162, 68, 22, '#d9a878', 1); merlons(g, x - 34, 162, 68, '#d9a878');
        dome(g, x + 8, 162, 11, P.turquoise, false, 7);
        for (const d of [-24, -10, 26]) { arch(g, x + d, 184, 8, 13); fill(g, '#5a3a2a', .7); }
        arch(g, x + 8, 184, 13, 18); fill(g, P.lapis, .9);
        palm(g, x - 44, 188, 40, i);
      } else {
        for (let k = 0; k < 7; k++) tuft(g, x + k * 7 - 20, 204 + (k % 3) * 5, 1.25, '#7d8a45', k % 3 ? null : P.rose);
        crag(g, x + 34, 214, 30, 16, '#c98f8f', i);
      }
    });
  } else {
    spread(n + 1, (x, i) => {
      if (i % 3 === 0) crag(g, x, 210, 62, 48, look.far[i % 4]!, i);
      else { cypress(g, x, 198, 54 + i % 30, i, '#52704f'); cypress(g, x + 18, 204, 36 + i % 14, i + 2, '#5f7f55'); }
      if (snow) { g.globalAlpha = .9; ellipse(g, x, 200, 26, 5, '#fbf9f4'); g.globalAlpha = 1; }
    });
  }
  const petals = snow ? [] : kind === 'valley' ? [P.vermilion, P.white, P.saffron] : kind === 'desert' ? [P.saffron] : [P.white, P.rose];
  spread(Math.round(period / 26), (x, i) => {
    for (const [dy, s] of [[162, .55], [216, .8], [232, .9]] as const) {
      if ((i + dy) % 3) tuft(g, x + (dy % 17), dy + i % 8, s, look.leaf, petals.length && i % 2 ? petals[i % petals.length]! : null);
    }
  });
}

export function nearStrip(g: G, period: number, kind: RoadKind, snow: boolean, seed: number): void {
  const r = rand(seed + 2);
  const look = LOOKS[kind];
  const path = snow ? '#d8d2d0' : look.path;
  rect(g, 0, 244, period, 26, path);
  stroke(g, [0, 244, period, 244], shade(path, -.4), 1.2);
  stroke(g, [0, 270, period, 270], shade(path, -.4), 1.2);
  rect(g, 0, 271, period, 30, snow ? '#f1eeea' : shade(look.field, -.04));
  for (let i = 0; i < period / 4.5; i++) circle(g, r() * (period - 4) + 2, 248 + r() * 19, .6 + r() * 1.4, shade(path, r() < .6 ? -.26 : .42));
  const n = Math.round(period / 30);
  for (let i = 0; i < n; i++) {
    const x = (i + r() * .8) * period / n, y = 284 + r() * 14, s = Math.floor(r() * 1e9);
    for (const d of [-period, 0, period]) {
      if (x + d < -40 || x + d > period + 40) continue;
      if (i % 7 === 3) crag(g, x + d, 312, 44, 24 + s % 12, look.far[s % 4]!, s);
      else tuft(g, x + d, y, 1.15, look.leaf, snow ? null : i % 2 ? P.vermilion : P.white);
    }
  }
}


export interface Company { camels: number; load: number; guard: number; companions: readonly number[]; dog: boolean }

/** Draws the walkers; `front` is where the leader rides. Sprites are cached by the caller through `blit`. */
export type Blit = (key: string, x: number, y: number, s: number, draw: (g: G) => void) => void;

const COATS = ['#b98a55', '#a2714a', '#c9a06a', '#8f6b52', '#d2b07c'];
const CLOTHS = [P.vermilion, P.turquoise, P.lapis, P.leaf, '#8a3f6a'];

export function caravan(blit: Blit, c: Company, front: number, y: number, s: number, phase: number, walking: boolean): void {
  const frame = (offset: number): number => walking ? Math.floor(((phase + offset) % 1) * 10) : 0;
  let x = front;
  const lead = frame(0);
  blit(`lead${lead}${walking}${c.companions.includes(1)}`, x, y + 2, s, (g) => {
    horse(g, lead / 10, '#e9dcc0', { coat: P.vermilion, hat: 'turban', hatColor: P.white, beard: '#4a362c' }, walking);
    if (c.companions.includes(1)) { g.save(); g.translate(10, -40); falcon(g); g.restore(); }
  });
  x -= 46 * s;
  if (c.dog) { const f = frame(.3); blit(`dog${f}${walking}`, x + 14 * s, y + 9, s, (g) => dog(g, f / 10, '#d9a441', walking)); }
  const folk = [
    { coat: P.lapis, hat: 'turban', hatColor: P.saffron }, { coat: P.leaf, hat: 'cap', hatColor: P.vermilion, beard: '#d9d0c0' },
    { coat: P.turquoise, hat: 'scarf', hatColor: P.vermilion }, { coat: '#8a3f6a', hat: 'hood', hatColor: P.stone }, { coat: '#b9783f', hat: 'straw', hatColor: '#d9b56a' },
  ] as const;
  const n = c.camels;
  if (!n) {
    for (const [i, d] of [folk[0], folk[1], folk[3]].entries()) {
      const pf = frame(i * .31);
      blit(`p${d.coat}${pf}${walking}`, x - i * 24 * s, y + 3, s, (g) => person(g, d, walking ? 'walk' : 'staff', pf / 10));
    }
  }
  for (let i = 0; i < n && x > -40; i++) {
    const f = frame(i * .23);
    // Every other camel has someone leading it on foot.
    if (i % 2 === 0) {
      const who = c.companions[i / 2];
      const d = folk[who ?? (i / 2) % folk.length]!;
      const pf = frame(i * .31);
      blit(`p${d.coat}${pf}${walking}`, x - 2 * s, y + 3, s, (g) => person(g, d, walking ? 'walk' : 'stand', pf / 10));
      x -= 20 * s;
    }
    x -= 26 * s;
    const load = c.load > i % 3 ? c.load : Math.max(0, c.load - 1);
    blit(`c${i % 5}${f}${walking}${load}`, x, y, s, (g) => camel(g, f / 10, COATS[i % 5]!, CLOTHS[i % 5]!, load, walking));
    x -= 36 * s;
    if (i < c.guard) {
      const gf = frame(i * .4 + .1);
      blit(`g${gf}${walking}`, x, y + 4, s * .9, (g) => horse(g, gf / 10, '#6a4a3a', { coat: P.deep, hat: 'cap', hatColor: P.stone }, walking));
      x -= 44 * s;
    }
  }
}

/** What waits on the road, to the right of the halted caravan. `t` moves whatever should move. */
export function meeting(g: G, w: number, pic: Picture, id: string, t: number): void {
  const x = w * .8, y = 262;
  const at = (dx: number, dy: number, s: number, draw: () => void): void => { g.save(); g.translate(x + dx, y + dy); g.scale(s, s); draw(); g.restore(); };
  const fire = (fx: number, fy: number): void => {
    for (let i = 0; i < 4; i++) stroke(g, [fx - 11 + i * 3, fy + 2, fx + 11 - i * 3, fy - 3], P.wood, 2.6);
    for (const [s, color] of [[1, P.vermilion], [.7, P.saffron], [.4, P.goldHi]] as const) {
      const fl = Math.sin(t * 9 + s * 7) * 3;
      g.beginPath(); g.moveTo(fx - 9 * s, fy - 2);
      g.bezierCurveTo(fx - 10 * s, fy - 14 * s, fx - 1, fy - 12 * s, fx + fl * s, fy - 27 * s);
      g.bezierCurveTo(fx + 2, fy - 14 * s, fx + 11 * s, fy - 13 * s, fx + 9 * s, fy - 2); g.closePath(); fill(g, color, s === 1 ? .9 : 0);
    }
  };
  const child = (dx: number, coat: string): void => at(dx, 0, .72, () => person(g, { coat, hat: 'cap', hatColor: P.saffron }, 'wave'));
  switch (pic) {
    case 'bandits': {
      const friend = id === 'riderFather';
      for (const [dx, dy, coat] of [[52, -20, '#8a6a4a'], [4, -4, '#3f3330'], [40, 10, '#6a4a3a']] as const) at(dx, dy, .96, () => {
        g.scale(-1, 1);
        horse(g, .02, coat, { coat: friend ? P.moss : '#4a3f5c', hat: friend ? 'turban' : 'hood', hatColor: friend ? P.white : '#3a2f48', beard: friend ? '#e8e2d4' : undefined }, false, !friend);
      });
      at(-30, 6, 1, () => { g.scale(-1, 1); person(g, { coat: friend ? P.saffron : '#5a2f3a', hat: friend ? 'cap' : 'hood', hatColor: '#2d2320' }, 'staff'); });
      break;
    }
    case 'storm': {
      // A rolling wall of dust with a curling face, and grit running before it.
      const sway = Math.sin(t * 1.4) * 4;
      rect(g, 0, 0, w, 300, 'rgba(150,90,40,.16)');
      const wall = (dx: number, color: string, top: number): void => {
        const left = w * .64 + dx + sway;
        g.beginPath();
        g.moveTo(w + 20, top);
        g.bezierCurveTo(left + 100, top - 30, left + 40, top - 6, left + 44, top + 30);
        g.bezierCurveTo(left - 6, top + 20, left - 12, top + 74, left + 24, top + 82);
        g.bezierCurveTo(left - 30, top + 92, left - 20, top + 150, left + 18, top + 154);
        g.bezierCurveTo(left - 34, top + 172, left - 26, 250, left + 4, 266);
        g.lineTo(w + 20, 270); g.closePath();
        fill(g, color, 1.3, '#6f4a30');
        g.strokeStyle = 'rgba(95,60,35,.75)'; g.lineWidth = 1.3;
        for (let i = 0; i < 9; i++) {
          const cx = left + 46 + (i * 37) % 90, cy = top + 30 + (i * 53) % (228 - top), r = 9 + (i % 4) * 4, a = t * 1.2 + i;
          g.beginPath(); g.arc(cx, cy, r, a, a + 4.2); g.arc(cx + 2, cy + 1, r * .5, a + 4.2, a + 8); g.stroke();
        }
      };
      wall(-22, '#d5a866', 72);
      wall(20, '#b9824a', 36);
      wall(66, '#96653c', 84);
      for (let i = 0; i < 70; i++) {
        const px = w - ((t * (90 + i % 40) + i * 71) % (w + 40)), py = 90 + (i * 37) % 200;
        stroke(g, [px, py, px + 10, py - 1.5], 'rgba(140,90,45,.6)', 1.2);
      }
      break;
    }
    case 'snow': {
      for (let i = 0; i < 90; i++) {
        const px = ((i * 97 + Math.sin(t + i) * 12 + t * 8) % (w + 20)), py = (i * 53 + t * (22 + i % 17)) % 300;
        circle(g, px, py, 1 + (i % 3) * .7, '#fffdf8', i % 3 === 2 ? .4 : 0);
      }
      crag(g, x + 40, 268, 88, 66, id === 'rockfall' ? '#a88f86' : '#f6f3ee', 5);
      crag(g, x + 2, 268, 50, 30, id === 'rockfall' ? '#8f7f86' : '#e9eef2', 8);
      break;
    }
    case 'camp': {
      at(58, -16, 1, () => tent(g, 0, 0, 62, id === 'sickness' ? P.moss : P.vermilion));
      fire(x, y - 2);
      at(-30, 0, 1, () => person(g, { coat: P.lapis, hat: 'turban', hatColor: P.white }, 'sit'));
      at(30, 2, 1, () => { g.scale(-1, 1); person(g, { coat: P.leaf, hat: 'cap', hatColor: P.vermilion, beard: '#d9d0c0' }, 'sit'); });
      if (id === 'moths') {
        stroke(g, [x - 62, y - 48, x - 10, y - 52], P.wood, 2.4);
        for (const [dx, col] of [[-58, P.vermilion], [-34, P.lapis]] as const) { rect(g, x + dx, y - 50, 20, 34, col, 1); tiles(g, x + dx + 3, y - 40, 14, 9, P.saffron); }
        for (let i = 0; i < 6; i++) ellipse(g, x - 46 + Math.sin(t * 2 + i * 2) * 24, y - 44 + Math.cos(t * 3 + i) * 16, 2.6, 1.6, P.white, .6);
      }
      if (id === 'crackedGlass' || id === 'dampSpice') for (let i = 0; i < 4; i++) { const px = x - 56 + i * 13; ellipse(g, px, y + 6, 4.5, 6.5, '#8fd0cc', .9); stroke(g, [px, y, px, y - 7], P.ink, 1.6); }
      if (id === 'sickness') { g.beginPath(); g.roundRect(x - 62, y - 4, 34, 11, 5); fill(g, P.turquoise, 1); circle(g, x - 62, y - 1, 5, '#e6b890', .9); rect(g, x - 68, y - 8, 11, 4, P.white, .7); }
      if (id === 'quarrel') at(-2, 8, 1, () => person(g, { coat: P.saffron, hat: 'turban', hatColor: P.turquoise }, 'wave'));
      break;
    }
    case 'stars': {
      tent(g, x + 58, y - 16, 56, P.lapis);
      at(-4, 2, 1.15, () => person(g, { coat: P.deep, hat: 'turban', hatColor: P.white, beard: '#e8e2d4' }, 'wave'));
      circle(g, x + 11, y - 40, 8, 'rgba(0,0,0,0)', 2, P.gold); circle(g, x + 11, y - 40, 5, 'rgba(0,0,0,0)', 1, P.gold);
      stroke(g, [x + 3, y - 40, x + 19, y - 40], P.gold, 1); stroke(g, [x + 11, y - 48, x + 11, y - 32], P.gold, 1);
      if (id === 'eclipse') { circle(g, w * .5, 52, 24, '#c9704a', 1.2, P.gold); circle(g, w * .5 - 9, 47, 21, 'rgba(30,20,50,.72)'); }
      else for (let i = 0; i < 5; i++) star(g, x - 90 + i * 34, 60 - (i % 3) * 17, 4 + (i % 2) * 2 + Math.sin(t * 2 + i), P.goldHi, .5);
      break;
    }
    case 'stranger': {
      if (id === 'pilgrims') { for (const [dx, coat] of [[-14, '#d9d0c0'], [10, '#a58f74'], [34, '#e8ddc4']] as const) at(dx, dx % 7, 1, () => { g.scale(-1, 1); person(g, { coat, hat: 'hood', hatColor: coat, beard: dx ? undefined : '#e8e2d4' }, 'staff'); }); break; }
      poly(g, [x + 24, y, x + 26, y - 26, x + 32, y - 31, x + 38, y - 26, x + 40, y], '#d9c7a4', 1.1);
      tiles(g, x + 27, y - 20, 11, 6, P.lapis);
      if (id === 'lostChild') { child(4, P.rose); at(-22, -2, .7, () => { dog(g, 0, '#f4efe2', false); }); }
      else if (id === 'letter') child(-4, P.turquoise);
      else at(4, 0, 1.1, () => { g.scale(-1, 1); person(g, { coat: id === 'youngRider' ? '#4a3f5c' : P.moss, hat: id === 'youngRider' ? 'cap' : 'turban', hatColor: id === 'youngRider' ? P.vermilion : P.white, beard: id === 'youngRider' ? undefined : '#4a362c' }, 'sit'); });
      break;
    }
    case 'merchant': {
      if (id === 'potter') {
        poly(g, [x - 8, y - 22, x + 54, y - 30, x + 52, y - 10, x - 6, y - 4], '#a8744a', 1.1);
        for (const dx of [6, 44]) { circle(g, x + dx, y - 2, 10, 'rgba(0,0,0,0)', 3, P.wood); stroke(g, [x + dx - 9, y - 2, x + dx + 9, y - 2], P.wood, 1.2); stroke(g, [x + dx, y - 11, x + dx, y + 7], P.wood, 1.2); }
        for (const [dx, dy] of [[4, -30], [20, -33], [36, -35]] as const) { g.beginPath(); g.ellipse(x + dx, y + dy, 7, 9, 0, 0, 6.28); fill(g, P.white, .9); stroke(g, [x + dx - 6, y + dy, x + dx + 6, y + dy], P.lapis, 2); }
      } else if (id === 'rival') {
        for (let i = 0; i < 2; i++) at(10 + i * 56, -22, .82, () => camel(g, .1, '#8f6b52', i ? P.saffron : '#8a3f6a', 2, false));
      } else {
        at(46, -10, .95, () => { g.scale(-1, 1); horse(g, .03, '#a58f74', null, false); });
        for (const [dx, col] of [[20, P.turquoise], [34, P.saffron], [27, P.rose]] as const) { g.beginPath(); g.roundRect(x + dx - 9, y - (col === P.rose ? 18 : 9), 18, 9, 4); fill(g, col, .9); }
      }
      at(-16, 2, 1.15, () => { g.scale(-1, 1); person(g, { coat: id === 'rival' ? '#8a3f6a' : P.saffron, hat: id === 'rival' ? 'scarf' : 'turban', hatColor: id === 'rival' ? P.turquoise : P.white, beard: id === 'rival' ? undefined : '#4a362c' }, 'wave'); });
      break;
    }
    case 'water': {
      if (id === 'mirage') {
        // A lake that trembles above the sand and does not quite touch it.
        g.globalAlpha = .72;
        for (let i = 0; i < 7; i++) {
          const yy = 176 + i * 3.4, half = 66 - Math.abs(i - 3) * 10 + Math.sin(t * 2 + i) * 5;
          stroke(g, [w * .68 - half, yy, w * .68, yy + Math.sin(t * 3 + i * 2) * 2.4, w * .68 + half, yy], i % 2 ? '#dff1ee' : '#5fa3ad', 3.2);
        }
        palm(g, w * .68 - 34, 174, 46, 3); palm(g, w * .68 + 30, 172, 36, 4);
        g.globalAlpha = 1;
        break;
      }
      if (id === 'cranes') { blossomTree(g, x + 34, y, 90, 7, P.white); for (let i = 0; i < 9; i++) bird(g, (w * 1.1 - t * 22 + Math.abs(i - 4) * 22) % (w + 60), 40 + Math.abs(i - 4) * 9 + i, 1.1, t * 1.3 + i * .13, P.white); break; }
      palm(g, x + 42, y - 8, 90, 3); palm(g, x + 66, y - 2, 62, 4);
      if (id === 'well') {
        rect(g, x - 18, y - 16, 36, 18, '#c9a27c', 1.1); tiles(g, x - 18, y - 14, 36, 7, P.lapis); ellipse(g, x, y - 16, 18, 5, '#4a3a2a', 1);
        stroke(g, [x - 16, y - 16, x - 10, y - 46], P.wood, 2.4); stroke(g, [x + 16, y - 16, x + 10, y - 46], P.wood, 2.4); stroke(g, [x - 14, y - 46, x + 14, y - 46], P.wood, 3);
        stroke(g, [x, y - 46, x, y - 27], P.ink, .8); rect(g, x - 4, y - 28, 8, 8, '#8a5a37', .9);
      } else {
        g.beginPath(); g.ellipse(x + 8, y - 2, 52, 13, 0, 0, 6.28); fill(g, '#5fa3ad', 1.2);
        for (let i = 0; i < 4; i++) stroke(g, [x - 26 + i * 20, y - 3 + (i % 2) * 6, x - 20 + i * 20, y - 7 + (i % 2) * 6 + Math.sin(t * 2 + i), x - 13 + i * 20, y - 3 + (i % 2) * 6], '#d9eee8', 1.1);
        for (let i = 0; i < 6; i++) tuft(g, x - 46 + i * 21, y + 8, .9, P.moss, i % 2 ? P.white : P.vermilion);
      }
      at(-40, 4, 1, () => person(g, { coat: P.leaf, hat: 'scarf', hatColor: P.rose }, 'stand'));
      break;
    }
    case 'ruin': {
      if (id === 'hermit') {
        crag(g, x + 30, y + 4, 116, 108, '#a9a3c4', 9);
        arch(g, x + 24, y - 4, 34, 48); fill(g, '#3a2a30', 1);
        at(2, 2, 1.1, () => { g.scale(-1, 1); person(g, { coat: '#b9a27c', hat: 'hood', hatColor: '#9a8462', beard: '#e8e2d4' }, 'sit'); });
        for (let i = 0; i < 5; i++) tuft(g, x - 34 + i * 9, y + 4, .9, P.moss, i % 2 ? P.white : P.saffron);
        break;
      }
      const col = '#d9b58a';
      rect(g, x - 24, y - 62, 17, 64, col, 1.1); poly(g, [x + 24, y + 2, x + 24, y - 42, x + 31, y - 36, x + 34, y - 48, x + 41, y - 40, x + 41, y + 2], col, 1.1);
      g.beginPath(); g.moveTo(x - 9, y - 40); g.quadraticCurveTo(x - 4, y - 76, x + 20, y - 72); g.lineTo(x + 14, y - 62); g.quadraticCurveTo(x, y - 62, x - 7, y - 36); g.closePath(); fill(g, col, 1.1);
      tiles(g, x - 24, y - 56, 17, 9, P.turquoise); tiles(g, x + 24, y - 30, 17, 8, P.lapis);
      for (const [dx, dy] of [[2, -2], [14, -1], [52, -3]] as const) poly(g, [x + dx, y + dy, x + dx + 4, y + dy - 7, x + dx + 11, y + dy - 4, x + dx + 12, y + dy + 1], col, .9);
      star(g, x + 8, y - 5, 4, P.turquoise, .6);
      break;
    }
    case 'river': {
      g.save();
      g.beginPath(); g.moveTo(x - 18, 196); g.bezierCurveTo(x - 4, 226, x - 40, 260, x - 30, 300); g.lineTo(x + 46, 300); g.bezierCurveTo(x + 34, 262, x + 58, 226, x + 40, 196); g.closePath();
      fill(g, '#5c93a8', 1.3); g.clip();
      for (let row = 0; row < 16; row++) for (let k = 0; k < 4; k++) {
        const px = x - 40 + k * 28 + (row % 2) * 12, py = 200 + ((row * 7 + t * 14) % 108);
        g.beginPath(); g.arc(px, py, 5, .3, 2.8); g.strokeStyle = 'rgba(230,246,240,.75)'; g.lineWidth = 1; g.stroke();
      }
      g.restore();
      if (id === 'oldBridge') {
        g.beginPath(); g.moveTo(x - 54, y + 8); g.lineTo(x - 54, y - 4); g.quadraticCurveTo(x + 6, y - 40, x + 66, y - 4); g.lineTo(x + 66, y + 8); g.quadraticCurveTo(x + 6, y - 24, x - 54, y + 8); fill(g, '#cf9a72', 1.2);
        stroke(g, [x - 54, y - 12, x + 6, y - 46, x + 66, y - 12], P.wood, 2);
        for (let i = -4; i <= 4; i++) stroke(g, [x + 6 + i * 13, y - 29 + i * i * 1.55, x + 6 + i * 13, y - 16 + i * i * 1.3], P.wood, 1.4);
      } else if (id === 'jadeRiver') {
        for (let i = 0; i < 9; i++) ellipse(g, x - 16 + (i * 29) % 46, y - 26 + (i * 17) % 40, 4, 2.6, i % 3 ? '#8fc7a4' : '#e4efd8', .8);
        at(6, 6, 1, () => person(g, { coat: P.white, hat: 'straw', hatColor: '#d9b56a' }, 'staff'));
      } else if (id !== 'flood') { for (let i = 0; i < 3; i++) { g.beginPath(); g.roundRect(x - 8 + i * 9, y - 22 + i * 10, 14, 11, 5); fill(g, '#c9a06a', .9); } }
      if (id === 'flood') at(2, -6 + Math.sin(t * 2) * 2, 1, () => { poly(g, [-26, 0, 26, 0, 20, 8, -20, 8], '#8a5a37', 1); person(g, { coat: P.moss, hat: 'cap', hatColor: P.ink }, 'staff'); });
      break;
    }
    case 'animal': {
      if (id === 'wolves') { for (const [dx, dy] of [[-8, 4], [32, -10], [56, 8]] as const) at(dx, dy, 1.15, () => { g.scale(-1, 1); wolf(g); }); }
      else if (id === 'dog') at(0, 4, 1.6, () => { g.scale(-1, 1); dog(g, 0, '#d9a441', false); });
      else if (id === 'falconChick' || id === 'falconGrown') {
        crag(g, x + 30, y + 4, 70, 52, '#b59bb8', 4);
        at(24, -44, id === 'falconChick' ? 1.1 : 1.9, () => { g.scale(-1, 1); falcon(g); });
        if (id === 'falconGrown') for (let i = 0; i < 4; i++) bird(g, x - 70 + i * 24 + Math.sin(t + i) * 6, 90 + i * 9, .8, t * 2 + i * .2, '#a2714a');
      } else if (id === 'camelCalf') { at(36, -6, 1, () => { g.scale(-1, 1); camel(g, .1, '#c9a06a', P.rose, 0, false); }); at(-10, 4, .55, () => camel(g, .3, '#e2c490', P.turquoise, 0, false)); }
      else if (id === 'lameCamel') { at(14, 2, 1.1, () => camel(g, .62, '#d2a15a', P.saffron, 0, false)); at(52, 4, 1.1, () => { g.scale(-1, 1); person(g, { coat: P.moss, hat: 'turban', hatColor: P.white, beard: '#4a362c' }, 'stand'); }); }
      else if (id === 'hawking') for (let i = 0; i < 6; i++) { const px = x - 34 + i * 16, py = y - 3 + (i % 3) * 5; ellipse(g, px, py, 6, 4.4, '#b98a55', .9); circle(g, px + 5, py - 5 - Math.max(0, Math.sin(t * 3 + i)) * 2, 2.6, '#8a5a37', .8); stroke(g, [px - 2, py, px + 3, py + 1], P.white, 1.4); }
      else {
        for (let i = 0; i < 7; i++) { const px = x - 26 + (i * 31) % 90, py = y - 16 + (i * 11) % 24; for (const d of [-4, 4]) stroke(g, [px + d, py, px + d, py + 7], P.ink, 1.4); ellipse(g, px, py - 2, 9, 6, '#f4efe2', .9); circle(g, px + 9, py - 5, 3.2, '#4a3a30', .7); }
        at(-44, 4, 1.05, () => person(g, { coat: '#b9783f', hat: 'cap', hatColor: P.stone, beard: '#4a362c' }, 'staff'));
      }
      break;
    }
    case 'gate': {
      if (id === 'envoy') {
        banner(g, x + 34, y - 78, P.saffron); banner(g, x - 6, y - 66, P.saffron);
        for (const [dx, coat] of [[2, P.saffron], [44, P.vermilion]] as const) at(dx, -4, 1, () => { g.scale(-1, 1); horse(g, .02, '#e9dcc0', { coat, hat: 'official', hatColor: P.ink }, false); });
        break;
      }
      const col = id === 'frontier' ? '#b9b09c' : '#d5ad80';
      rect(g, x + 4, y - 70, 74, 72, col, 1.2); merlons(g, x + 4, y - 70, 74, col); tiles(g, x + 4, y - 62, 74, 9, P.lapis); door(g, x + 40, y + 2, 28, 46, P.turquoise);
      if (id === 'frontier') { banner(g, x + 14, y - 98, P.vermilion); banner(g, x + 60, y - 98, P.vermilion); }
      else dome(g, x + 40, y - 70, 16, P.turquoise, false, 8);
      at(-14, 4, 1.15, () => { g.scale(-1, 1); person(g, { coat: id === 'frontier' ? P.vermilion : P.deep, hat: id === 'frontier' ? 'official' : 'turban', hatColor: id === 'frontier' ? P.ink : P.white, beard: '#4a362c' }, 'staff'); });
      rect(g, x - 42, y - 12, 22, 3, P.wood, .8); stroke(g, [x - 39, y - 9, x - 39, y + 2], P.wood, 2); stroke(g, [x - 23, y - 9, x - 23, y + 2], P.wood, 2); rect(g, x - 37, y - 18, 13, 6, P.white, .7);
      break;
    }
    case 'music': {
      ellipse(g, x + 8, y + 3, 46, 9, P.vermilion, 1); ellipse(g, x + 8, y + 3, 34, 6, P.saffron, .6);
      at(8, -2, 1.3, () => { g.scale(-1, 1); person(g, { coat: P.turquoise, hat: 'turban', hatColor: P.white, beard: '#4a362c' }, 'play'); });
      if (id === 'musicianReturns') for (const dx of [44, 66]) at(dx, -4, 1, () => { g.scale(-1, 1); person(g, { coat: dx > 50 ? P.rose : P.moss, hat: 'cap', hatColor: P.saffron }, 'sit'); });
      for (let i = 0; i < 4; i++) {
        const k = (t * .4 + i * .25) % 1, nx = x - 18 - k * 34 + Math.sin(k * 9) * 6, ny = y - 40 - k * 56;
        g.globalAlpha = 1 - k; flower(g, nx, ny, 4, i % 2 ? P.vermilion : P.lapis); stroke(g, [nx + 3, ny, nx + 4, ny - 11], P.ink, 1); g.globalAlpha = 1;
      }
      break;
    }
    case 'feast': {
      if (id === 'letterHome') {
        house(g, x + 38, y + 2, 62, 58, '#f0dcae', 3);
        door(g, x + 28, y + 2, 17, 30, P.lapis); arch(g, x + 28, y + 2, 17, 30); fill(g, '#2f6fbc', 1);
        at(-4, 4, 1.05, () => { g.scale(-1, 1); person(g, { coat: P.plum, hat: 'scarf', hatColor: P.white }, 'staff'); });
      } else if (id === 'horseRace') {
        for (const [dx, dy, coat, rc] of [[-10, -14, '#a2714a', P.vermilion], [34, 4, '#d9d0c0', P.turquoise], [62, -20, '#4a3a30', P.saffron]] as const) at(dx + Math.sin(t * 2 + dx) * 6, dy, .95, () => horse(g, (t * 1.6 + dx * .01) % 1, coat, { coat: rc, hat: 'cap', hatColor: P.white }, true));
      } else {
        stall(g, x + 52, y - 8, 50, P.vermilion, 5);
        for (const [dx, coat, o] of [[-26, P.rose, 0], [-2, P.turquoise, .4], [22, P.saffron, .7]] as const) at(dx, 3, 1.05, () => person(g, { coat, hat: o ? 'turban' : 'scarf', hatColor: o ? P.white : P.vermilion }, 'dance', (t * 1.2 + o) % 1));
        ellipse(g, x - 46, y - 8, 9, 10, '#b9783f', 1.2); ellipse(g, x - 46, y - 8, 6, 7, P.white, .8);
      }
      break;
    }
  }
}

export function drift(g: G, w: number, t: number, time: Time): void {
  const body = time === 'night' ? '#4a67a8' : time === 'dusk' ? '#f6d5b8' : P.white;
  const line = time === 'night' ? '#93a9dc' : time === 'day' ? P.lapis : '#7a5c86';
  for (let i = 0; i < 3; i++) {
    const x = ((i * (w + 160) / 3 - t * (2.5 + i)) % (w + 160) + w + 160) % (w + 160) - 80;
    cloud(g, x, 26 + (i * 29) % 40, .62 + (i % 2) * .2, body, line);
  }
}
