/** The miniaturist's hand: palette, outlines and the motifs every page of the album is built from. */
export type G = CanvasRenderingContext2D;

export const P = {
  parchment: '#f1e2c0', paper: '#f7ecd0', lapis: '#22478c', deep: '#172f66', turquoise: '#2f9c95', vermilion: '#c4452d', saffron: '#e0a02c',
  rose: '#d98c8c', leaf: '#6f8f4e', moss: '#4f6e3c', gold: '#c79a3b', goldHi: '#efd27a', ink: '#2d2320', white: '#fbf5e4', brick: '#c0764a',
  sand: '#e6c588', lilac: '#b59bb8', sky: '#8fc3c6', plum: '#7a4a6e', stone: '#d9c7a4', night: '#1c2f63', wood: '#8a5a37',
} as const;

export const INK = P.ink;

/** A small seeded stream, so that a place looks the same every visit. */
export function rand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shade(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const to = k > 0 ? 255 : 30, a = Math.abs(k);
  const f = (v: number): number => Math.round(v + (to - v) * a);
  return `#${((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1)}`;
}

export function fill(g: G, color: string, line = 0, ink: string = INK): void {
  g.fillStyle = color;
  g.fill();
  if (line > 0) { g.strokeStyle = ink; g.lineWidth = line; g.stroke(); }
}
export function circle(g: G, x: number, y: number, r: number, color: string, line = 0, ink?: string): void {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); fill(g, color, line, ink);
}
export function ellipse(g: G, x: number, y: number, rx: number, ry: number, color: string, line = 0, rot = 0): void {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); fill(g, color, line);
}
export function rect(g: G, x: number, y: number, w: number, h: number, color: string, line = 0, ink?: string): void {
  g.beginPath(); g.rect(x, y, w, h); fill(g, color, line, ink);
}
export function poly(g: G, pts: readonly number[], color: string, line = 0, ink?: string): void {
  g.beginPath();
  g.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i]!, pts[i + 1]!);
  g.closePath();
  fill(g, color, line, ink);
}
export function stroke(g: G, pts: readonly number[], color: string, width: number): void {
  g.beginPath();
  g.moveTo(pts[0]!, pts[1]!);
  if (pts.length === 6) g.quadraticCurveTo(pts[2]!, pts[3]!, pts[4]!, pts[5]!);
  else if (pts.length === 8) g.bezierCurveTo(pts[2]!, pts[3]!, pts[4]!, pts[5]!, pts[6]!, pts[7]!);
  else for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i]!, pts[i + 1]!);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke();
}
/** The pointed arch of the east. The path starts and ends at the two feet. */
export function arch(g: G, x: number, base: number, w: number, h: number): void {
  const spring = base - h * .58, top = base - h;
  g.beginPath();
  g.moveTo(x - w / 2, base);
  g.lineTo(x - w / 2, spring);
  g.bezierCurveTo(x - w / 2, top + h * .16, x - w * .2, top + h * .1, x, top);
  g.bezierCurveTo(x + w * .2, top + h * .1, x + w / 2, top + h * .16, x + w / 2, spring);
  g.lineTo(x + w / 2, base);
  g.closePath();
}
/** Eight-pointed star of two squares. */
export function star(g: G, x: number, y: number, r: number, color: string, line = 0): void {
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, d = i % 2 ? r * .55 : r;
    g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  g.closePath();
  fill(g, color, line);
}
export function flower(g: G, x: number, y: number, r: number, petal: string, heart: string = P.saffron): void {
  g.fillStyle = petal;
  g.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = i * 1.2566 - 1.5708;
    g.moveTo(x, y);
    g.arc(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .5, 0, Math.PI * 2);
  }
  g.fill();
  circle(g, x, y, r * .34, heart);
}

/** A tuft of grass with a flower or two: the ground of every miniature is sown with them. */
export function tuft(g: G, x: number, y: number, s: number, leaf: string, petal: string | null): void {
  g.beginPath();
  for (const [dx, dy] of [[-5, -3], [-3, -6], [0, -7.5], [3, -6], [5, -3]] as const) {
    g.moveTo(x, y);
    g.quadraticCurveTo(x + dx * s * .2, y + dy * s * .8, x + dx * s, y + dy * s);
  }
  g.strokeStyle = leaf; g.lineWidth = 1 * s; g.lineCap = 'round'; g.stroke();
  if (petal) { flower(g, x - 2 * s, y - 7 * s, 2.2 * s, petal); flower(g, x + 3.5 * s, y - 5 * s, 1.7 * s, petal); }
}

/** A curling cloud of the Chinese kind that the Persian painters loved. */
export function cloud(g: G, x: number, y: number, s: number, body: string, line: string): void {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.beginPath();
  g.moveTo(-34, 6);
  g.bezierCurveTo(-30, -4, -20, -3, -18, 1);
  g.bezierCurveTo(-20, -12, -2, -16, 3, -6);
  g.bezierCurveTo(8, -17, 26, -12, 22, -1);
  g.bezierCurveTo(30, -6, 40, 0, 34, 5);
  g.bezierCurveTo(48, 6, 56, 12, 66, 10);
  g.bezierCurveTo(50, 17, 36, 9, 24, 11);
  g.bezierCurveTo(12, 14, -4, 8, -14, 11);
  g.bezierCurveTo(-28, 14, -44, 8, -58, 13);
  g.bezierCurveTo(-50, 4, -42, 8, -34, 6);
  g.closePath();
  fill(g, body, 1.1 / Math.max(s, .5), line);
  g.strokeStyle = line; g.lineWidth = .8;
  for (const [cx, cy, r] of [[-8, -1, 6], [13, -3, 5], [29, 4, 3.5]] as const) {
    g.beginPath(); g.arc(cx, cy, r, 2.6, 6.6); g.arc(cx + 1, cy + 1, r * .5, .3, 3.6); g.stroke();
  }
  g.restore();
}

/** Rocks as the miniaturists saw them: coral-like lumps of soft colour, each edged and hollowed with a brush. */
export function crag(g: G, x: number, base: number, w: number, h: number, color: string, seed: number, snow = false): void {
  const r = rand(seed);
  const tip = x + (r() - .5) * w * .35;
  const lumps = 4 + Math.floor(r() * 3);
  const left: [number, number][] = [], right: [number, number][] = [];
  for (let i = 1; i <= lumps; i++) {
    const t = i / (lumps + 1);
    left.push([x - w / 2 + (tip - (x - w / 2)) * t + (r() - .5) * w * .14, base - h * Math.sqrt(t) + (r() - .5) * h * .1]);
    right.push([x + w / 2 + (tip - (x + w / 2)) * t + (r() - .5) * w * .14, base - h * Math.sqrt(t) + (r() - .5) * h * .1]);
  }
  const pts: [number, number][] = [[x - w / 2, base], ...left, [tip, base - h], ...right.reverse(), [x + w / 2, base]];
  const bumps = (): void => {
    g.beginPath();
    g.moveTo(pts[0]![0], pts[0]![1]);
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1]!, [bx, by] = pts[i]!;
      const dx = bx - ax, dy = by - ay;
      g.quadraticCurveTo((ax + bx) / 2 + dy * .42, (ay + by) / 2 - dx * .42, bx, by);
    }
    g.closePath();
  };
  bumps();
  fill(g, color, 1.1, shade(color, -.62));
  g.save();
  bumps();
  g.clip();
  // Washes of light and shadow, then the curling contour strokes.
  for (let i = 0; i < 5; i++) {
    const cx = x + (r() - .5) * w * .8, cy = base - r() * h * .9;
    g.globalAlpha = .55;
    ellipse(g, cx, cy, w * (.08 + r() * .14), h * (.05 + r() * .1), shade(color, i % 2 ? .42 : -.22), 0, r() - .5);
    g.globalAlpha = 1;
  }
  g.strokeStyle = shade(color, -.45);
  g.lineWidth = .7;
  for (let i = 0; i < 9; i++) {
    const cx = x + (r() - .5) * w * .85, cy = base - r() * h * .85, s = 2 + r() * Math.min(9, w * .09);
    g.beginPath();
    g.arc(cx, cy, s, 3.3, 5.9);
    g.arc(cx + s * 1.3, cy + s * .2, s * .55, 3.6, 6.2);
    g.stroke();
  }
  if (snow) {
    // A white cap with tongues running down the gullies.
    const line = base - h * .68;
    g.beginPath();
    g.moveTo(x - w, base - h * 2);
    g.lineTo(x - w, line);
    for (let i = 0; i < 9; i++) {
      const px = x - w / 2 + i * w / 8;
      g.quadraticCurveTo(px - w / 16, line + (i % 2 ? h * .16 : -h * .08) + r() * h * .08, px, line + (r() - .5) * h * .1);
    }
    g.lineTo(x + w, line);
    g.lineTo(x + w, base - h * 2);
    g.closePath();
    fill(g, '#fbf8f0', .9, '#7f7f9c');
  }
  g.restore();
}

export function cypress(g: G, x: number, base: number, h: number, seed: number, color: string = P.moss): void {
  const w = h * .26;
  rect(g, x - 1.3, base - h * .12, 2.6, h * .12, P.wood, .6);
  g.beginPath();
  g.moveTo(x, base - h);
  g.bezierCurveTo(x + w * .2, base - h * .82, x + w * .75, base - h * .5, x + w * .5, base - h * .22);
  g.bezierCurveTo(x + w * .36, base - h * .06, x - w * .36, base - h * .06, x - w * .5, base - h * .22);
  g.bezierCurveTo(x - w * .75, base - h * .5, x - w * .2, base - h * .82, x, base - h);
  fill(g, color, 1, shade(color, -.55));
  const r = rand(seed);
  g.strokeStyle = shade(color, .35);
  g.lineWidth = .8;
  for (let y = base - h * .8; y < base - h * .14; y += h * .065) {
    const half = w * .34 * Math.sqrt(Math.max(0, (y - (base - h)) / h));
    for (let k = -1; k <= 1; k++) {
      g.beginPath(); g.arc(x + k * half * .75 + (r() - .5) * 2, y, h * .026, .2, 2.9); g.stroke();
    }
  }
}

/** A tree in flower, or in leaf: a twisting trunk and a crown painted one blossom at a time. */
export function blossomTree(g: G, x: number, base: number, h: number, seed: number, petal: string, leaf: string = P.leaf): void {
  const r = rand(seed);
  const lean = (r() - .5) * h * .2;
  const trunk = shade(P.wood, -.12);
  stroke(g, [x, base, x - h * .08, base - h * .28, x + h * .1, base - h * .36, x + lean, base - h * .66], trunk, h * .07);
  stroke(g, [x, base - h * .3, x - h * .2, base - h * .42, x - h * .28, base - h * .62], trunk, h * .035);
  stroke(g, [x + h * .04, base - h * .42, x + h * .2, base - h * .48, x + h * .3, base - h * .7], trunk, h * .03);
  const crown = [[-.26, -.66, .17], [.02, -.82, .21], [.27, -.7, .17], [-.08, -.63, .17], [.12, -.6, .15]] as const;
  for (const [dx, dy, rr] of crown) ellipse(g, x + dx * h + lean * .5, base + dy * h, rr * h, rr * h * .72, shade(leaf, -.1));
  for (const [dx, dy, rr] of crown) {
    const cx = x + dx * h + lean * .5, cy = base + dy * h;
    for (let i = 0; i < 9; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * rr * h;
      ellipse(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d * .75, h * .032, h * .016, shade(leaf, r() * .5 - .1), 0, r() * 3);
    }
    for (let i = 0; i < 6; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * rr * h * .95;
      flower(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d * .72, h * .032 + r() * h * .012, petal, P.vermilion);
    }
  }
}

export function poplar(g: G, x: number, base: number, h: number, seed: number): void {
  cypress(g, x, base, h, seed, seed % 3 ? '#88a04f' : '#c2a23f');
}

export function palm(g: G, x: number, base: number, h: number, seed: number): void {
  const r = rand(seed);
  const top = x + (r() - .5) * h * .25;
  stroke(g, [x, base, x + (top - x) * .2, base - h * .5, top, base - h * .8], P.wood, h * .06);
  g.strokeStyle = shade(P.wood, -.4); g.lineWidth = .6;
  for (let i = 1; i < 9; i++) { g.beginPath(); g.arc(x + (top - x) * i / 11, base - h * .09 * i, h * .032, .2, 2.9); g.stroke(); }
  for (const [dx, dy] of [[-.42, -.66], [-.34, -.92], [-.05, -1.04], [.28, -.96], [.42, -.7]] as const) {
    const ex = top + dx * h, ey = base + dy * h;
    g.beginPath();
    g.moveTo(top, base - h * .8);
    g.quadraticCurveTo((top + ex) / 2, ey - h * .14, ex, ey);
    g.quadraticCurveTo((top + ex) / 2, ey + h * .03, top, base - h * .76);
    fill(g, P.leaf, .8, P.moss);
    stroke(g, [top, base - h * .79, (top + ex) / 2, ey - h * .07, ex, ey], shade(P.leaf, .35), .6);
  }
  circle(g, top - 2, base - h * .76, h * .03, P.saffron, .5);
  circle(g, top + 3, base - h * .75, h * .03, P.brick, .5);
}

/** Silver water with the curls the old painters drew on it. */
export function water(g: G, x: number, y: number, w: number, h: number, seed: number, color = '#5c93a8'): void {
  rect(g, x, y, w, h, color);
  const r = rand(seed);
  g.lineWidth = .8;
  for (let row = y + 4, k = 0; row < y + h - 1; row += 6, k++) {
    for (let cx = x + (k % 2) * 8 + r() * 4; cx < x + w - 5; cx += 16) {
      g.strokeStyle = k % 3 ? shade(color, .5) : shade(color, -.3);
      g.beginPath();
      g.arc(cx, row, 4, .2, 2.9);
      g.arc(cx + 6, row, 2, 3.4, 6.1);
      g.stroke();
    }
  }
}

let grain: HTMLCanvasElement | null = null;
export function forgetGrain(): void { grain = null; }
/** Paper tooth and flecks of pigment over a finished layer. */
export function paperGrain(g: G, x: number, y: number, w: number, h: number): void {
  if (!grain) {
    grain = document.createElement('canvas');
    grain.width = grain.height = 256;
    const t = grain.getContext('2d')!;
    const r = rand(7);
    for (let i = 0; i < 5200; i++) {
      const dark = r() < .55;
      t.fillStyle = dark ? `rgba(92,58,30,${.05 + r() * .09})` : `rgba(255,250,230,${.08 + r() * .12})`;
      t.fillRect(r() * 256, r() * 256, 1 + r() * 1.6, 1 + r() * 1.6);
    }
    for (let i = 0; i < 260; i++) {
      t.strokeStyle = `rgba(110,75,40,${.04 + r() * .06})`;
      t.lineWidth = .8;
      const px = r() * 256, py = r() * 256;
      t.beginPath(); t.moveTo(px, py); t.quadraticCurveTo(px + r() * 10 - 5, py + r() * 6, px + r() * 18 - 9, py + r() * 8 - 4); t.stroke();
    }
  }
  g.save();
  g.fillStyle = g.createPattern(grain, 'repeat')!;
  g.fillRect(x, y, w, h);
  g.restore();
}
