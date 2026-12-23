/** Sky, hills and ground shared by towns and roads. All in scene units: 300 high, `w` wide. */
import { type G, P, circle, cloud, crag, flower, paperGrain, rand, rect, shade, star, tuft } from './paint';

export type Time = 'dawn' | 'day' | 'dusk' | 'night';
export const H = 300;

export function sky(g: G, w: number, time: Time, seed: number): void {
  const r = rand(seed + 5);
  const bands = { dawn: ['#86bdbb', '#c9d9bd', '#f2d9a0'], day: ['#d3a548', '#e2bc62', '#edd28a'], dusk: ['#8a5f86', '#d98c8c', '#eeb45c'], night: ['#142552', '#1d3470', '#31508c'] }[time];
  const grad = g.createLinearGradient(0, 0, 0, 150);
  bands.forEach((c, i) => grad.addColorStop(i / 2, c));
  g.fillStyle = grad;
  g.fillRect(0, 0, w, H);
  if (time === 'day') {
    // Gold leaf: many small patches catching the light differently.
    for (let i = 0; i < w * .9; i++) {
      g.globalAlpha = .1 + r() * .2;
      rect(g, r() * w, r() * 130, 4 + r() * 9, 3 + r() * 7, r() < .5 ? '#f6df96' : '#b88a35');
    }
    g.globalAlpha = 1;
  }
  if (time === 'night') {
    for (let i = 0; i < w / 7; i++) {
      const x = r() * w, y = r() * 105;
      if (i % 4 === 0) star(g, x, y, 2 + r() * 2, P.goldHi); else circle(g, x, y, .5 + r(), P.goldHi);
    }
    circle(g, w * .82, 34, 15, P.goldHi, 1, P.gold);
    circle(g, w * .82 + 6.5, 30, 13, bands[0]!);
  }
  if (time === 'dawn' || time === 'dusk') {
    const x = w * (time === 'dawn' ? .84 : .14);
    for (let i = 0; i < 24; i++) {
      const a = i * .2618;
      g.beginPath(); g.moveTo(x, 52);
      g.arc(x, 52, i % 2 ? 26 : 34, a, a + .09);
      g.fillStyle = 'rgba(239,210,122,.8)'; g.fill();
    }
    circle(g, x, 52, 17, time === 'dawn' ? P.goldHi : P.vermilion, 1, P.gold);
  }
}

export function clouds(g: G, w: number, time: Time, seed: number): void {
  const r = rand(seed + 9);
  const body = time === 'night' ? '#4a67a8' : time === 'dusk' ? '#f6d5b8' : P.white;
  const line = time === 'night' ? '#93a9dc' : time === 'day' ? P.lapis : '#7a5c86';
  const n = Math.max(2, Math.round(w / 170));
  for (let i = 0; i < n; i++) cloud(g, (i + .2 + r() * .5) * w / n, 16 + r() * 34, .55 + r() * .3, body, line);
}

/** A skyline of coloured rock: two ranks of crags that close the picture at the top. */
export function ridge(g: G, w: number, base: number, height: number, colors: readonly string[], seed: number, snowy = false): void {
  const r = rand(seed + 13);
  for (let rank = 0; rank < 2; rank++) {
    for (let x = -20 + rank * 35; x < w + 40; x += 46 + r() * 34) {
      const h = height * (rank ? .35 + r() * .4 : .55 + r() * .55), cw = 70 + r() * 60;
      const color = colors[Math.floor(r() * colors.length)]!;
      const s = Math.floor(r() * 1e9);
      crag(g, x, base + rank * 8, cw, h, rank ? color : shade(color, .16), s, snowy && !rank);
    }
  }
}

export function ground(g: G, w: number, top: number, color: string, seed: number): void {
  const r = rand(seed + 17);
  g.beginPath();
  g.moveTo(0, top + 6);
  for (let x = 0; x < w; x += 60) g.quadraticCurveTo(x + 30, top - 6 + r() * 14, x + 60, top + r() * 8);
  g.lineTo(w + 60, H); g.lineTo(0, H); g.closePath();
  g.fillStyle = color; g.fill();
  g.strokeStyle = shade(color, -.45); g.lineWidth = 1; g.stroke();
  for (let i = 0; i < w / 14; i++) {
    g.globalAlpha = .35;
    g.beginPath();
    g.ellipse(r() * w, top + 12 + r() * (H - top), 12 + r() * 34, 3 + r() * 8, 0, 0, 6.28);
    g.fillStyle = shade(color, r() < .5 ? .3 : -.14); g.fill();
    g.globalAlpha = 1;
  }
}

/** Tufts in a loose lattice, never on the road. */
export function sow(g: G, w: number, top: number, bottom: number, leaf: string, petals: readonly string[], seed: number, gap = 30): void {
  const r = rand(seed + 23);
  for (let y = top, row = 0; y < bottom; y += gap * .62, row++) {
    for (let x = (row % 2) * gap / 2; x < w; x += gap) {
      const px = x + (r() - .5) * gap * .6, py = y + (r() - .5) * 7;
      if (py > 236 && py < 272) continue;
      const s = .55 + (py - 100) / 420;
      tuft(g, px, py, s, leaf, petals.length && r() < .55 ? petals[Math.floor(r() * petals.length)]! : null);
    }
  }
}

/** The beaten track the caravan walks on. */
export function road(g: G, w: number, color: string, seed: number): void {
  const r = rand(seed + 29);
  g.beginPath();
  g.moveTo(-5, 246);
  for (let x = 0; x < w + 60; x += 80) g.quadraticCurveTo(x + 40, 241 + r() * 8, x + 80, 246);
  g.lineTo(w + 90, 268);
  for (let x = w + 80; x > -80; x -= 80) g.quadraticCurveTo(x - 40, 268 + r() * 7, x - 80, 269);
  g.closePath();
  g.fillStyle = color; g.fill();
  g.strokeStyle = shade(color, -.4); g.lineWidth = 1; g.stroke();
  for (let i = 0; i < w / 5; i++) {
    const x = r() * w, y = 249 + r() * 17;
    circle(g, x, y, .6 + r() * 1.3, shade(color, r() < .6 ? -.28 : .4));
  }
}

export function scatterFlowers(g: G, x: number, y: number, n: number, spread: number, color: string, seed: number): void {
  const r = rand(seed);
  for (let i = 0; i < n; i++) flower(g, x + (r() - .5) * spread, y + (r() - .5) * 8, 1.6 + r(), color);
}

export { paperGrain };
