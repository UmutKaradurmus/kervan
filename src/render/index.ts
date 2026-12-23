/** The album page: parchment, an illuminated border, and inside it the painting of where the caravan is. */
import type { Picture, RoadKind } from '../core';
import { type G, P, circle, flower, forgetGrain, paperGrain, rand, rect, star, stroke } from './paint';
import { paintTown, type Life } from './towns';
import { H, sky, type Time } from './scenery';
import { caravan, drift, farStrip, meeting, midStrip, nearStrip, type Blit, type Company } from './road';
import { bird } from './figures';

export type Scene =
  | ({ kind: 'town'; town: number } & Company)
  | ({ kind: 'road'; road: RoadKind; snow: boolean; col: number; seed: number; walking: boolean; pic: Picture | null; event: string } & Company);

export interface Area { x: number; y: number; w: number; h: number }

export interface Renderer {
  resize(width: number, height: number, dpr: number, painting: Area): void;
  show(scene: Scene): void;
  render(dt: number): void;
  setReducedMotion(on: boolean): void;
  destroy(): void;
}

const canvas = (w: number, h: number): [HTMLCanvasElement, G] => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return [c, c.getContext('2d')!];
};

const NIGHT = new Set<Picture>(['camp', 'stars']);

export function createRenderer(target: HTMLCanvasElement, options: { reducedMotion: boolean }): Renderer {
  const context = target.getContext('2d', { alpha: false });
  if (!context) throw new Error('canvas-unavailable');
  const g: G = context;
  let reduced = options.reducedMotion;
  let dpr = 1, width = 0, height = 0;
  let area: Area = { x: 0, y: 0, w: 1, h: 1 };
  let inner: Area = area;
  /** Device pixels per scene unit, and the scene's width in units. */
  let s = 1, w = 400;
  let page: HTMLCanvasElement | null = null;
  let border: HTMLCanvasElement | null = null;
  let scene: Scene | null = null;
  let layers: HTMLCanvasElement[] = [];
  let life: Life | null = null;
  let key = '';
  let t = 0, walk = 0, scroll = 0;
  let fade = 0;
  /** The margins are painted only when something has drawn over them. */
  let whole = true;
  /** True from a resize until the next frame: there is no picture to fade from. */
  let blank = true;
  const [old, oldG] = canvas(1, 1);
  const sprites = new Map<string, HTMLCanvasElement>();

  function paintPage(): void {
    const [c, p] = canvas(width * dpr, height * dpr);
    p.scale(dpr, dpr);
    rect(p, 0, 0, width, height, P.parchment);
    const r = rand(99);
    for (let i = 0; i < 70; i++) {
      p.globalAlpha = .18;
      p.beginPath(); p.ellipse(r() * width, r() * height, 20 + r() * 90, 14 + r() * 50, r() * 3, 0, 6.28);
      p.fillStyle = r() < .5 ? '#fbf2da' : '#e4cf9e'; p.fill();
    }
    p.globalAlpha = 1;
    // Gold sprigs scattered in the margins, as on an album leaf.
    for (let i = 0; i < width * height / 5200; i++) {
      const x = r() * width, y = r() * height;
      p.globalAlpha = .34;
      stroke(p, [x, y + 9, x + r() * 8 - 4, y + 3, x + r() * 6 - 3, y - 4], P.gold, 1);
      flower(p, x + r() * 4 - 2, y - 6, 3, P.gold, P.goldHi);
      p.globalAlpha = 1;
    }
    paperGrain(p, 0, 0, width, height);
    page = c;
  }

  /** The illuminated frame: gold rules, a lapis band with a running vine, medallions at the corners. */
  function paintBorder(): void {
    const [c, p] = canvas(width * dpr, height * dpr);
    p.scale(dpr, dpr);
    const { x, y, w: aw, h: ah } = area;
    const b = inner.x - x;
    const band = (inset: number, thick: number, color: string): void => {
      p.strokeStyle = color; p.lineWidth = thick;
      p.strokeRect(x + inset + thick / 2, y + inset + thick / 2, aw - 2 * inset - thick, ah - 2 * inset - thick);
    };
    band(0, 1, P.ink);
    band(1, b - 4, P.lapis);
    band(1, 1.5, P.gold);
    band(b - 4.5, 2.5, P.goldHi);
    band(b - 2, 1.5, P.vermilion);
    band(b - .8, .8, P.ink);
    const mid = (b - 3) / 2 + .5, size = Math.max(1.6, b * .2);
    const vine = (x0: number, y0: number, dx: number, dy: number, len: number): void => {
      const n = Math.max(2, Math.round(len / 22));
      for (let i = 0; i < n; i++) {
        const a = i * len / n, m = a + len / n / 2, side = i % 2 ? 1 : -1;
        stroke(p, [x0 + dx * a, y0 + dy * a, x0 + dx * m + dy * side * size * 1.7, y0 + dy * m + dx * side * size * 1.7, x0 + dx * (a + len / n), y0 + dy * (a + len / n)], P.gold, .9);
        if (i % 2) flower(p, x0 + dx * m, y0 + dy * m, size * 1.25, P.rose, P.goldHi);
        else star(p, x0 + dx * m, y0 + dy * m, size, P.goldHi);
      }
    };
    vine(x + b * 1.4, y + mid, 1, 0, aw - b * 2.8);
    vine(x + b * 1.4, y + ah - mid, 1, 0, aw - b * 2.8);
    vine(x + mid, y + b * 1.4, 0, 1, ah - b * 2.8);
    vine(x + aw - mid, y + b * 1.4, 0, 1, ah - b * 2.8);
    for (const [cx, cy] of [[x + mid, y + mid], [x + aw - mid, y + mid], [x + mid, y + ah - mid], [x + aw - mid, y + ah - mid]] as const) {
      star(p, cx, cy, b * .82, P.gold, 1);
      circle(p, cx, cy, b * .42, P.vermilion, .8);
      flower(p, cx, cy, b * .34, P.goldHi, P.turquoise);
    }
    border = c;
  }

  function strip(period: number, paint: (p: G) => void, grain = true): HTMLCanvasElement {
    const [c, p] = canvas(period * s, H * s);
    p.scale(c.width / period, c.height / H);
    paint(p);
    if (grain) {
      p.globalCompositeOperation = 'source-atop';
      p.setTransform(dpr, 0, 0, dpr, 0, 0);
      paperGrain(p, 0, 0, c.width / dpr, c.height / dpr);
    }
    return c;
  }

  const timeOf = (sc: Extract<Scene, { kind: 'road' }>): Time =>
    sc.pic && NIGHT.has(sc.pic) ? 'night' : sc.pic === 'storm' ? 'dusk' : (['day', 'dawn', 'day', 'dusk'] as const)[(sc.col + sc.seed) % 4]!;

  function sceneKey(sc: Scene): string {
    return sc.kind === 'town' ? `t${sc.town}` : `r${sc.road}${sc.snow}${sc.col}${sc.seed}${timeOf(sc)}`;
  }

  function build(): void {
    if (!scene) return;
    life = null;
    if (scene.kind === 'town') {
      const town = scene.town;
      layers = [strip(w, (p) => { life = paintTown(p, w, town); })];
      return;
    }
    const sc = scene, time = timeOf(sc), snow = sc.snow || sc.pic === 'snow' && sc.road === 'pass';
    const period = Math.ceil(w / 100) * 200;
    const dim = (p: G): void => {
      if (time !== 'night' && time !== 'dusk') return;
      p.globalCompositeOperation = 'source-atop';
      rect(p, 0, 0, period, H, time === 'night' ? 'rgba(30,48,120,.46)' : 'rgba(170,70,60,.14)');
      p.globalCompositeOperation = 'source-over';
    };
    layers = [
      strip(w, (p) => sky(p, w, time, sc.seed + sc.col)),
      strip(period, (p) => { farStrip(p, period, sc.road, snow, sc.seed + sc.col * 7); dim(p); }),
      strip(period, (p) => { midStrip(p, period, sc.road, snow, sc.seed + sc.col * 7); dim(p); }),
      strip(period, (p) => { nearStrip(p, period, sc.road, snow, sc.seed + sc.col * 7); dim(p); }),
    ];
  }

  const blit: Blit = (name, x, y, scale, draw) => {
    const k = `${name}:${scale.toFixed(2)}`;
    let sprite = sprites.get(k);
    if (!sprite) {
      if (sprites.size > 500) sprites.clear();
      const [c, p] = canvas(110 * scale * s, 90 * scale * s);
      p.scale(s * scale, s * scale);
      p.translate(55, 78);
      draw(p);
      sprites.set(k, sprite = c);
    }
    g.drawImage(sprite, inner.x * dpr + (x - 55 * scale) * s, inner.y * dpr + (y - 78 * scale) * s);
  };

  function paintScene(): void {
    const sc = scene!;
    const ox = inner.x * dpr, oy = inner.y * dpr;
    g.save();
    g.beginPath(); g.rect(ox, oy, inner.w * dpr, inner.h * dpr); g.clip();
    const units = (): void => { g.setTransform(s, 0, 0, s, ox, oy); };
    const pixels = (): void => { g.setTransform(1, 0, 0, 1, 0, 0); };
    if (sc.kind === 'town') {
      g.drawImage(layers[0]!, ox, oy);
      units();
      if (life) animate(life);
      pixels();
      // The caravan rests at the gate.
      caravan(blit, { ...sc, camels: Math.min(sc.camels, 4), guard: Math.min(sc.guard, 1) }, w * .84, 263, .82, 0, false);
      units();
    } else {
      g.drawImage(layers[0]!, ox, oy);
      const time = timeOf(sc);
      units(); if (time !== 'night') drift(g, w, t, time); pixels();
      const period = Math.ceil(w / 100) * 200;
      for (const [i, speed] of [[1, .16], [2, .5], [3, 1]] as const) {
        const px = Math.round(((scroll * speed) % period) * s);
        g.drawImage(layers[i]!, ox - px, oy);
        g.drawImage(layers[i]!, ox - px + layers[i]!.width, oy);
      }
      if (sc.walking) caravan(blit, sc, w * .8, 262, 1.18, walk, !reduced);
      else {
        caravan(blit, { ...sc, guard: Math.min(sc.guard, 1) }, w * .4, 262, 1.14, 0, false);
        units();
        if (sc.pic) {
          // Weather and sky fill the page; people and things are drawn larger, about their own feet.
          const k = sc.pic === 'storm' || sc.pic === 'snow' || sc.event === 'eclipse' || sc.event === 'mirage' ? 1 : 1.48;
          g.save();
          g.translate(w * .77, 264); g.scale(k, k); g.translate(-w * .8, -262);
          meeting(g, w, sc.pic, sc.event, reduced ? 1 : t);
          g.restore();
        }
      }
      units();
    }
    g.restore();
  }

  function animate(l: Life): void {
    if (reduced) return;
    for (const [x, y] of l.smoke) {
      for (let i = 0; i < 4; i++) {
        const k = (t * .16 + i * .25 + x * .01) % 1;
        g.globalAlpha = .75 * (1 - k);
        circle(g, x + Math.sin(k * 6 + x) * 5 + k * 12, y - k * 40, 2.5 + k * 6, P.white);
      }
    }
    g.globalAlpha = 1;
    g.lineWidth = 1; g.strokeStyle = '#eaf6ee';
    for (const [x, y, span] of l.shimmer) {
      for (let i = 0; i < 9; i++) {
        const px = x + ((i * 67) % 100 / 100 - .5) * span, py = y + ((i * 31) % 17) - 8;
        g.globalAlpha = Math.max(0, Math.sin(t * 1.6 + i * 2.1)) * .9;
        g.beginPath(); g.moveTo(px - 5, py); g.quadraticCurveTo(px, py - 2, px + 5, py); g.stroke();
      }
    }
    g.globalAlpha = 1;
    if (l.birds) {
      for (let i = 0; i < 4; i++) {
        const x = ((t * (11 + i) + i * 31 + 90) % (w + 140)) - 70;
        bird(g, x, 34 + i * 11 + Math.sin(t + i) * 4, .62, t * 1.6 + i * .3, l.time === 'night' ? P.white : P.ink);
      }
    }
  }

  // A lost canvas comes back empty, and so may every page painted off screen.
  const repaint = (): void => {
    if (!width) return;
    sprites.clear();
    forgetGrain();
    paintPage();
    paintBorder();
    build();
    fade = 0;
    whole = true;
  };
  target.addEventListener('contextrestored', repaint);

  return {
    resize(nw, nh, ratio, painting) {
      const nd = Math.min(2, ratio || 1);
      if (nw === width && nh === height && nd === dpr && painting.x === area.x && painting.y === area.y && painting.w === area.w && painting.h === area.h) return;
      width = nw; height = nh; dpr = nd; area = painting;
      target.width = Math.round(width * dpr);
      target.height = Math.round(height * dpr);
      const b = Math.round(Math.max(9, Math.min(20, Math.min(area.w, area.h) * .045)));
      inner = { x: area.x + b, y: area.y + b, w: Math.max(1, area.w - 2 * b), h: Math.max(1, area.h - 2 * b) };
      s = inner.h * dpr / H;
      w = inner.w * dpr / s;
      // A very tall painting would be too narrow to compose: cut the sides instead.
      if (w < 330) { w = 330; s = inner.w * dpr / w; s = Math.max(s, inner.h * dpr / H); w = inner.w * dpr / s; }
      sprites.clear();
      old.width = target.width; old.height = target.height;
      fade = 0;
      whole = true;
      blank = true;
      paintPage();
      paintBorder();
      build();
    },
    show(next) {
      const k = sceneKey(next);
      const changed = k !== key || scene?.kind !== next.kind || (next.kind === 'road' && scene?.kind === 'road' && (scene.event !== next.event || scene.walking !== next.walking));
      if (changed && key && !reduced && width && !blank) {
        oldG.drawImage(target, 0, 0);
        fade = 1;
      }
      const rebuild = k !== key;
      scene = next;
      key = k;
      if (rebuild && width) build();
    },
    render(dt) {
      if (!page || !scene) return;
      if (!reduced) t += dt;
      if (scene.kind === 'road' && scene.walking && !reduced) { walk = (walk + dt * .9) % 1; scroll += dt * 34; }
      blank = false;
      const all = whole || fade > 0;
      whole = fade > 0;
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (all) g.drawImage(page, 0, 0);
      paintScene();
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (all && border) g.drawImage(border, 0, 0);
      if (fade > 0) {
        g.globalAlpha = fade;
        g.drawImage(old, 0, 0);
        g.globalAlpha = 1;
        fade -= dt * 2.4;
      }
    },
    setReducedMotion(on) { reduced = on; if (on) fade = 0; },
    destroy() { target.removeEventListener('contextrestored', repaint); sprites.clear(); layers = []; page = border = null; },
  };
}
