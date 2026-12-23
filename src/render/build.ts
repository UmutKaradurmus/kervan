/** Architecture in the flat manner: every face seen from the front, every wall patterned. */
import { type G, P, arch, circle, fill, flower, poly, rand, rect, shade, star, stroke } from './paint';

/** A band of tiles: stars and crosses in two glazes. */
export function tiles(g: G, x: number, y: number, w: number, h: number, base: string, a: string = P.goldHi, b: string = P.turquoise): void {
  rect(g, x, y, w, h, base, .8);
  const step = h * 1.15, n = Math.max(1, Math.floor(w / step));
  for (let i = 0; i < n; i++) {
    const cx = x + (i + .5) * w / n;
    if (i % 2) star(g, cx, y + h / 2, h * .42, a);
    else poly(g, [cx, y + 1, cx + h * .34, y + h / 2, cx, y + h - 1, cx - h * .34, y + h / 2], b);
  }
}

export function door(g: G, x: number, base: number, w: number, h: number, frame: string): void {
  arch(g, x, base, w * 1.45, h * 1.18); fill(g, frame, .9);
  arch(g, x, base, w, h); fill(g, '#4a2f22', .9);
  stroke(g, [x, base - 1, x, base - h * .86], '#8a5a37', .8);
  circle(g, x - 2, base - h * .4, .8, P.gold); circle(g, x + 2, base - h * .4, .8, P.gold);
}

export function lattice(g: G, x: number, base: number, w: number, h: number, lit = false): void {
  arch(g, x, base, w, h); fill(g, lit ? P.goldHi : '#5a3a2a', .8);
  g.save(); arch(g, x, base, w, h); g.clip();
  g.strokeStyle = lit ? '#8a5a37' : P.gold; g.lineWidth = .55;
  g.beginPath();
  for (let k = -h; k < h; k += 3) { g.moveTo(x - w / 2, base - h - k); g.lineTo(x + w / 2, base - h - k + w); g.moveTo(x + w / 2, base - h - k); g.lineTo(x - w / 2, base - h - k + w); }
  g.stroke();
  g.restore();
}

export function merlons(g: G, x: number, y: number, w: number, color: string): void {
  const n = Math.max(1, Math.round(w / 9));
  const s = w / n;
  for (let i = 0; i < n; i++) poly(g, [x + i * s + s * .15, y, x + i * s + s * .15, y - 4, x + i * s + s * .5, y - 8, x + i * s + s * .85, y - 4, x + i * s + s * .85, y], color, .8);
}

/** Courses of brick suggested by a few short strokes. */
export function bricks(g: G, x: number, y: number, w: number, h: number, color: string, seed: number): void {
  const r = rand(seed);
  g.strokeStyle = shade(color, -.26); g.lineWidth = .55;
  g.beginPath();
  for (let row = y + 5, k = 0; row < y + h - 2; row += 6, k++) {
    for (let bx = x + 3 + (k % 2) * 6; bx < x + w - 7; bx += 14) if (r() < .7) { g.moveTo(bx, row); g.lineTo(bx + 7, row); g.moveTo(bx, row); g.lineTo(bx, row + 3); }
  }
  g.stroke();
}

export function house(g: G, x: number, base: number, w: number, h: number, wall: string, seed: number, lit = false): void {
  const r = rand(seed);
  rect(g, x - w / 2, base - h, w, h, wall, 1);
  bricks(g, x - w / 2, base - h, w, h, wall, seed + 1);
  rect(g, x + w / 2 - w * .16, base - h, w * .16, h, 'rgba(70,40,20,.14)');
  const top = r();
  if (top < .34) dome(g, x, base - h, w * .34, r() < .5 ? P.turquoise : P.brick, false, 3);
  else if (top < .5) { poly(g, [x - w / 2 - 3, base - h, x, base - h - w * .28, x + w / 2 + 3, base - h], P.vermilion, 1); stroke(g, [x - w / 2, base - h, x + w / 2, base - h], P.ink, 1.4); }
  else { rect(g, x - w / 2 - 2, base - h - 4, w + 4, 5, shade(wall, .28), .9); if (r() < .6) merlons(g, x - w / 2, base - h - 4, w, shade(wall, .28)); }
  if (r() < .7) tiles(g, x - w / 2 + 2, base - h + 4, w - 4, 6, r() < .5 ? P.lapis : P.vermilion);
  door(g, x - (w > 34 ? w * .16 : 0), base, Math.min(11, w * .3), Math.min(19, h * .46), shade(wall, .32));
  if (w > 34) lattice(g, x + w * .24, base - h * .28, 9, 14, lit);
  if (h > 46) for (const dx of [-.22, .22]) lattice(g, x + w * dx, base - h * .6, 8, 12, lit && r() < .6);
}

/** A dome on its drum. `ribbed` gives the melon ribs of Samarkand. */
export function dome(g: G, x: number, base: number, r: number, color: string, ribbed: boolean, drum = r * .7): void {
  if (drum > 0) {
    rect(g, x - r * .82, base - drum, r * 1.64, drum, P.stone, 1);
    if (drum > 9) { tiles(g, x - r * .82, base - drum, r * 1.64, Math.min(9, drum * .45), P.lapis); for (let i = -2; i <= 2; i++) if (drum > 16) lattice(g, x + i * r * .3, base - 2, r * .17, drum * .42); }
  }
  const y = base - drum;
  const shape = (): void => {
    g.beginPath();
    g.moveTo(x - r * .84, y);
    g.bezierCurveTo(x - r * 1.18, y - r * .55, x - r * .82, y - r * 1.12, x, y - r * 1.42);
    g.bezierCurveTo(x + r * .82, y - r * 1.12, x + r * 1.18, y - r * .55, x + r * .84, y);
    g.closePath();
  };
  shape(); fill(g, color, 1.1);
  g.save(); shape(); g.clip();
  g.fillStyle = 'rgba(20,20,50,.22)'; g.fillRect(x + r * .3, y - r * 1.5, r, r * 1.6);
  g.fillStyle = 'rgba(255,250,220,.25)'; g.beginPath(); g.ellipse(x - r * .45, y - r * .7, r * .2, r * .45, .35, 0, 6.28); g.fill();
  if (ribbed) for (let i = -4; i <= 4; i++) stroke(g, [x + i * r * .2, y, x + i * r * .31, y - r * .8, x, y - r * 1.42], shade(color, -.34), 1);
  else for (let i = -2; i <= 2; i++) star(g, x + i * r * .36, y - r * (.55 - Math.abs(i) * .08), r * .1, P.goldHi);
  g.restore();
  rect(g, x - r * .9, y - 2, r * 1.8, 3.5, P.goldHi, .7);
  if (r > 7) {
    stroke(g, [x, y - r * 1.4, x, y - r * 1.4 - r * .34], P.gold, 1.4);
    circle(g, x, y - r * 1.55, r * .07 + .8, P.goldHi, .6);
    g.beginPath(); g.arc(x, y - r * 1.82, r * .09 + 1, .5, 5.8); g.strokeStyle = P.gold; g.lineWidth = 1.2; g.stroke();
  }
}

export function minaret(g: G, x: number, base: number, h: number, w: number, color: string, cap: string = P.turquoise, taper = .7): void {
  const tw = w * taper, top = base - h;
  poly(g, [x - w / 2, base, x - tw / 2, top, x + tw / 2, top, x + w / 2, base], color, 1);
  poly(g, [x + w * .14, base, x + tw * .14, top, x + tw / 2, top, x + w / 2, base], 'rgba(70,35,10,.18)');
  for (const [at, bh] of [[.16, 7], [.36, 4], [.56, 9], [.74, 4], [.9, 7]] as const) {
    const bw = w + (tw - w) * at;
    tiles(g, x - bw / 2, base - h * at - bh, bw, bh, at === .56 ? P.lapis : shade(color, -.18), P.goldHi, P.turquoise);
  }
  rect(g, x - tw * .82, top - 4, tw * 1.64, 5, shade(color, .3), .9);
  rect(g, x - tw * .5, top - 17, tw, 13, shade(color, .12), .9);
  for (let i = -1; i <= 1; i++) lattice(g, x + i * tw * .3, top - 4, tw * .2, 11);
  rect(g, x - tw * .66, top - 20, tw * 1.32, 4, shade(color, .3), .8);
  dome(g, x, top - 20, tw * .48, cap, false, 0);
}

/** The tall tiled gateway with its pointed niche. */
export function portal(g: G, x: number, base: number, w: number, h: number, wall: string, glaze: string): void {
  rect(g, x - w / 2, base - h, w, h, wall, 1.1);
  rect(g, x - w / 2 + 4, base - h + 4, w - 8, h - 4, glaze, .8);
  tiles(g, x - w / 2 + 4, base - h + 5, w - 8, 8, P.deep);
  for (const s of [-1, 1]) for (let y = base - h + 22; y < base - 8; y += 10) star(g, x + s * (w / 2 - 9), y, 3.2, P.goldHi, .4);
  arch(g, x, base, w * .66, h * .82); fill(g, P.goldHi, 1);
  arch(g, x, base, w * .6, h * .79); fill(g, P.deep, .8);
  g.save(); arch(g, x, base, w * .6, h * .79); g.clip();
  // Honeycomb vault hinted in rows of little arches.
  for (let row = 0; row < 3; row++) {
    const y = base - h * .79 + h * .18 + row * 8;
    for (let cx = x - w * .3 + (row % 2) * 4; cx < x + w * .32; cx += 8.5) { arch(g, cx, y + 8, 8, 9); fill(g, row % 2 ? P.turquoise : P.lapis, .6, P.goldHi); }
  }
  g.restore();
  door(g, x, base, w * .2, h * .32, P.stone);
  merlons(g, x - w / 2, base - h, w, wall);
}

export function cityWall(g: G, x0: number, x1: number, base: number, h: number, color: string, gate: number | null, seed: number): void {
  rect(g, x0, base - h, x1 - x0, h, color, 1);
  bricks(g, x0, base - h, x1 - x0, h, color, seed);
  merlons(g, x0, base - h, x1 - x0, color);
  for (let x = x0 + 8; x < x1; x += 74) {
    if (gate !== null && Math.abs(x - gate) < 40) continue;
    rect(g, x - 9, base - h - 11, 18, h + 11, shade(color, .14), 1);
    merlons(g, x - 10, base - h - 11, 20, shade(color, .14));
    lattice(g, x, base - h + 6, 5, 9);
  }
  if (gate !== null) {
    rect(g, gate - 22, base - h - 16, 44, h + 16, shade(color, .2), 1);
    tiles(g, gate - 22, base - h - 13, 44, 8, P.lapis);
    merlons(g, gate - 23, base - h - 16, 46, shade(color, .2));
    door(g, gate, base, 20, Math.min(h + 2, 30), P.turquoise);
  }
}

/** A tiled roof with upturned eaves, as at the eastern end of the road. */
export function eaves(g: G, x: number, y: number, w: number, h: number, color: string): void {
  g.beginPath();
  g.moveTo(x - w / 2 - 9, y - 5);
  g.quadraticCurveTo(x - w / 2 + 2, y + 2, x - w * .3, y);
  g.lineTo(x + w * .3, y);
  g.quadraticCurveTo(x + w / 2 - 2, y + 2, x + w / 2 + 9, y - 5);
  g.quadraticCurveTo(x + w * .3, y - h * .5, x + w * .24, y - h);
  g.lineTo(x - w * .24, y - h);
  g.quadraticCurveTo(x - w * .3, y - h * .5, x - w / 2 - 9, y - 5);
  g.closePath();
  fill(g, color, 1);
  g.strokeStyle = shade(color, -.35); g.lineWidth = .7;
  g.beginPath();
  for (let i = -6; i <= 6; i++) { g.moveTo(x + i * w * .035, y - h); g.lineTo(x + i * w * .07, y - 1); }
  g.stroke();
  stroke(g, [x - w * .26, y - h, x + w * .26, y - h], P.gold, 2.2);
  for (const s of [-1, 1]) circle(g, x + s * (w / 2 + 8), y - 3, 1.5, P.goldHi, .5);
}

export function hall(g: G, x: number, base: number, w: number, h: number, roof: string): void {
  rect(g, x - w / 2, base - h, w, h, P.vermilion, 1);
  const n = Math.max(2, Math.round(w / 20));
  for (let i = 0; i < n; i++) lattice(g, x - w / 2 + (i + .5) * w / n, base - 2, w / n * .55, h * .7, i % 2 === 0);
  for (let i = 0; i <= n; i++) rect(g, x - w / 2 + i * w / n - 1.6, base - h, 3.2, h, shade(P.vermilion, -.28), .5);
  tiles(g, x - w / 2, base - h, w, 5, P.turquoise, P.goldHi, P.white);
  eaves(g, x, base - h, w, h * .55, roof);
}

export function pagoda(g: G, x: number, base: number, levels: number, w: number, roof: string, wall: string = P.stone): void {
  let y = base, lw = w;
  for (let i = 0; i < levels; i++) {
    const h = w * .34 - i * 1.2;
    rect(g, x - lw * .36, y - h, lw * .72, h, wall, 1);
    lattice(g, x, y - 1, lw * .14, h * .8);
    eaves(g, x, y - h, lw * .86, h * .42, roof);
    y -= h * 1.42; lw *= .86;
  }
  stroke(g, [x, y + 2, x, y - 12], P.gold, 2);
  for (let i = 0; i < 3; i++) circle(g, x, y - 3 - i * 4, 2.6 - i * .6, P.goldHi, .6);
}

export function tent(g: G, x: number, base: number, w: number, color: string): void {
  const h = w * .7;
  g.beginPath();
  g.moveTo(x - w / 2, base); g.lineTo(x - w * .42, base - h * .5);
  g.quadraticCurveTo(x - w * .12, base - h * .7, x, base - h);
  g.quadraticCurveTo(x + w * .12, base - h * .7, x + w * .42, base - h * .5);
  g.lineTo(x + w / 2, base); g.closePath();
  fill(g, P.white, 1);
  for (let i = -1; i <= 1; i++) poly(g, [x, base - h * .92, x + i * w * .3 - w * .06, base - h * .52, x + i * w * .3 + w * .06, base - h * .52], color, .5);
  tiles(g, x - w * .43, base - h * .53, w * .86, 6, color);
  door(g, x, base, w * .22, h * .4, color);
  stroke(g, [x, base - h, x, base - h - 8], P.wood, 1.2);
  poly(g, [x, base - h - 8, x + 10, base - h - 5.5, x, base - h - 3], P.vermilion, .6);
}

export function stall(g: G, x: number, base: number, w: number, color: string, seed: number): void {
  const r = rand(seed);
  for (const s of [-1, 1]) stroke(g, [x + s * w * .45, base, x + s * w * .45, base - 26], P.wood, 1.8);
  g.beginPath();
  g.moveTo(x - w / 2 - 3, base - 24);
  g.lineTo(x - w * .36, base - 34); g.lineTo(x + w * .36, base - 34); g.lineTo(x + w / 2 + 3, base - 24);
  const n = 5;
  for (let i = n - 1; i >= 0; i--) g.quadraticCurveTo(x - w / 2 - 3 + (w + 6) * (i + .5) / n, base - 18, x - w / 2 - 3 + (w + 6) * i / n, base - 24);
  g.closePath(); fill(g, color, 1);
  for (let i = 1; i < n; i++) stroke(g, [x - w * .36 + w * .72 * i / n, base - 33, x - w / 2 + w * i / n, base - 23], P.white, 1.6);
  rect(g, x - w * .45, base - 9, w * .9, 9, P.wood, .9);
  const wares = [P.saffron, P.vermilion, P.leaf, P.turquoise, P.rose];
  for (let i = 0; i < 6; i++) {
    const wx = x - w * .38 + i * w * .15, c = wares[Math.floor(r() * wares.length)]!;
    g.beginPath(); g.ellipse(wx, base - 10, w * .062, 4 + r() * 3, 0, Math.PI, 0); fill(g, c, .6);
  }
}

export function vine(g: G, x0: number, x1: number, y: number, seed: number): void {
  const r = rand(seed);
  for (let x = x0; x <= x1; x += (x1 - x0) / 3) stroke(g, [x, y + 34, x, y - 2], P.wood, 2);
  stroke(g, [x0 - 4, y, x1 + 4, y], P.wood, 2.4);
  for (let x = x0; x < x1; x += 8) {
    const dy = r() * 5 - 2;
    poly(g, [x, y + dy - 6, x + 6, y + dy - 2, x + 4, y + dy + 4, x, y + dy + 2, x - 4, y + dy + 4, x - 6, y + dy - 2], r() < .5 ? P.leaf : P.moss, .6);
    if (r() < .5) for (const [dx, gy] of [[-2, 6], [2, 6], [0, 9], [-2, 10], [2, 10], [0, 13]] as const) circle(g, x + dx, y + gy + dy, 2, P.plum, .4);
  }
}

export function banner(g: G, x: number, y: number, color: string): void {
  stroke(g, [x, y + 22, x, y - 4], P.wood, 1.4);
  g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(x + 9, y - 7, x + 19, y - 2); g.lineTo(x + 14, y + 2); g.lineTo(x + 19, y + 6); g.quadraticCurveTo(x + 9, y + 2, x, y + 6);
  g.closePath(); fill(g, color, .8);
  flower(g, x + 6, y + 1, 2.4, P.goldHi, P.white);
}
