/** People and animals, drawn standing on (0, 0) and facing east (right). `step` is the walk phase, 0..1. */
import { type G, P, circle, ellipse, fill, poly, rect, shade, star, stroke } from './paint';

const TAU = Math.PI * 2;

function leg(g: G, hx: number, hy: number, phase: number, len: number, width: number, color: string): void {
  const s = Math.sin(phase * TAU), lift = Math.max(0, Math.cos(phase * TAU)) * 3;
  const fx = hx + s * len * .28, fy = -lift;
  const kx = (hx + fx) / 2 + 1.6 + lift * .5, ky = (hy + fy) / 2;
  stroke(g, [hx, hy, kx, ky, fx, fy - 1], P.ink, width + 1.6);
  stroke(g, [hx, hy, kx, ky, fx, fy - 1], color, width);
  ellipse(g, fx + 1.2, fy - .8, width * .9, 1.5, P.ink);
}

/** A two-humped camel, some 56 units long. */
export function camel(g: G, step: number, coat: string, cloth: string, load: number, walking = true): void {
  const bob = walking ? Math.sin(step * TAU * 2) * .9 : 0;
  const far = shade(coat, -.22);
  leg(g, -13, -24, walking ? step + .5 : .12, 24, 3.2, far);
  leg(g, 11, -25, walking ? step + .75 : .05, 25, 3.2, far);
  g.save();
  g.translate(0, bob);
  // Tail.
  stroke(g, [-20, -30, -26, -28, -24, -17], P.ink, 3);
  stroke(g, [-20, -30, -26, -28, -24, -17], coat, 1.6);
  circle(g, -24, -16, 2, shade(coat, -.45));
  // Body with its two humps, and the long neck.
  g.beginPath();
  g.moveTo(-21, -30);
  g.bezierCurveTo(-18, -35, -17, -46, -11, -45);
  g.bezierCurveTo(-6, -44, -6, -35, -1, -34);
  g.bezierCurveTo(3, -35, 3, -46, 9, -45);
  g.bezierCurveTo(14, -44, 13, -36, 17, -33);
  g.bezierCurveTo(21, -31, 23, -32, 24, -38);
  g.bezierCurveTo(25, -45, 25, -52, 30, -55);
  g.bezierCurveTo(33, -58, 37, -57, 38, -54);
  g.lineTo(44, -51);
  g.bezierCurveTo(46, -49, 44, -46, 41, -47);
  g.bezierCurveTo(37, -47, 34, -48, 33, -46);
  g.bezierCurveTo(31, -40, 31, -30, 26, -25);
  g.bezierCurveTo(20, -20, 12, -19, 0, -19);
  g.bezierCurveTo(-12, -19, -21, -22, -21, -30);
  g.closePath();
  fill(g, coat, 1);
  // Shaggy mane, ear and eye.
  g.strokeStyle = shade(coat, -.4); g.lineWidth = 1;
  g.beginPath();
  for (let i = 0; i < 6; i++) { g.moveTo(29 + i * .4 - i, -38 + i * 3); g.quadraticCurveTo(32 - i, -35 + i * 3, 29 - i, -33 + i * 3); }
  g.moveTo(-12, -44); g.quadraticCurveTo(-9, -48, -7, -43);
  g.moveTo(8, -44); g.quadraticCurveTo(11, -48, 13, -42);
  g.stroke();
  poly(g, [32, -55, 33, -61, 36, -55], coat, .9);
  circle(g, 37.5, -52.5, 1.1, P.ink);
  stroke(g, [43, -48.5, 40, -48.6], P.ink, .7);
  // Halter.
  stroke(g, [40, -54, 41, -47], P.vermilion, 1.4);
  stroke(g, [40, -50, 33, -47, 24, -40], P.vermilion, .9);
  // Saddle cloth with fringe.
  g.beginPath();
  g.moveTo(-14, -38);
  g.quadraticCurveTo(-3, -31, 12, -38);
  g.lineTo(14, -24);
  g.quadraticCurveTo(0, -20, -16, -24);
  g.closePath();
  fill(g, cloth, 1);
  stroke(g, [-14.5, -28, 0, -24.5, 13, -28], P.goldHi, 2);
  for (let x = -14; x <= 12; x += 3.7) stroke(g, [x, -23.5, x, -20], cloth, 1.4);
  star(g, -1, -30.5, 3.4, P.goldHi, .4);
  // Bales: rolled carpets and sacks, as much as is carried.
  if (load > 0) {
    g.beginPath(); g.roundRect(-9, -44, 17, 9, 4); fill(g, P.lapis, 1);
    stroke(g, [-5, -44, -5, -35], P.goldHi, 1); stroke(g, [4, -44, 4, -35], P.goldHi, 1);
    ellipse(g, 7.5, -39.5, 2.4, 4.4, P.vermilion, .8);
  }
  if (load > 1) { g.beginPath(); g.roundRect(-8, -52, 14, 8.5, 4); fill(g, P.saffron, 1); stroke(g, [-1, -52, -1, -44], P.wood, 1); }
  if (load > 2) ellipse(g, -1, -54.5, 4.5, 3.8, P.turquoise, 1);
  // Bell.
  circle(g, 28, -33, 2, P.gold, .7);
  g.restore();
  leg(g, -16, -25, walking ? step : .03, 25, 3.8, coat);
  leg(g, 15, -25, walking ? step + .25 : -.04, 25, 3.8, coat);
}

export interface Dress { coat: string; hat: 'turban' | 'cap' | 'hood' | 'straw' | 'official' | 'scarf'; hatColor: string; beard?: string }
export type Pose = 'walk' | 'stand' | 'sit' | 'staff' | 'wave' | 'play' | 'dance';

/** A traveller some 34 units tall. */
export function person(g: G, d: Dress, pose: Pose, step = 0): void {
  const skin = '#e6b890';
  const sit = pose === 'sit' || pose === 'play';
  const y = sit ? 9 : pose === 'walk' ? Math.sin(step * TAU * 2) * .6 : pose === 'dance' ? -Math.abs(Math.sin(step * TAU)) * 3 : 0;
  if (!sit) {
    if (pose === 'walk') { leg(g, -1, -12, step, 12, 2.6, shade(d.coat, -.45)); leg(g, 2, -12, step + .5, 12, 2.6, shade(d.coat, -.3)); }
    else { rect(g, -4, -8, 3, 7, shade(d.coat, -.4), .6); rect(g, 1.5, -8, 3, 7, shade(d.coat, -.4), .6); ellipse(g, -2, -.8, 3, 1.4, P.ink); ellipse(g, 3.6, -.8, 3, 1.4, P.ink); }
  }
  g.save();
  g.translate(0, y);
  // Robe.
  g.beginPath();
  if (sit) {
    g.moveTo(-4, -26); g.quadraticCurveTo(-8, -18, -11, -10); g.quadraticCurveTo(0, -6, 12, -10); g.quadraticCurveTo(8, -18, 4, -26);
  } else {
    g.moveTo(-4, -26); g.quadraticCurveTo(-7, -18, -7.5, -7); g.quadraticCurveTo(0, -5, 7.5, -7); g.quadraticCurveTo(7, -18, 4, -26);
  }
  g.closePath();
  fill(g, d.coat, 1);
  stroke(g, [0, -25, 1, sit ? -9 : -7], P.goldHi, 1);
  stroke(g, [-5.6, -16, 5.6, -16], shade(d.coat, .45), 2);
  // Arm.
  const hand: [number, number] = pose === 'wave' || pose === 'dance' ? [9, -31] : pose === 'staff' ? [8, -19] : pose === 'play' ? [7, -17]
    : pose === 'walk' ? [3 + Math.sin(step * TAU) * 4, -14] : [6, -15];
  stroke(g, [1, -23, 5, -18, hand[0], hand[1]], P.ink, 4.6);
  stroke(g, [1, -23, 5, -18, hand[0], hand[1]], shade(d.coat, -.14), 3);
  circle(g, hand[0], hand[1], 1.6, skin, .5);
  if (pose === 'dance') { stroke(g, [-2, -23, -7, -24, -10, -31], shade(d.coat, -.14), 3); circle(g, -10, -31, 1.6, skin, .5); }
  if (pose === 'staff') stroke(g, [9, -29, 8.5, -y], P.wood, 1.6);
  if (pose === 'play') {
    stroke(g, [3, -15, 15, -23], P.wood, 2.2);
    ellipse(g, 1, -14, 6, 4.6, '#b9783f', 1, -.55);
    circle(g, 1.5, -14.5, 1.4, P.ink);
  }
  // Head.
  circle(g, .6, -29.5, 4.3, skin, .9);
  circle(g, 2.4, -30.2, .65, P.ink);
  stroke(g, [1.6, -31.6, 3.4, -31.4], P.ink, .6);
  if (d.beard) { g.beginPath(); g.moveTo(-1.5, -28.5); g.quadraticCurveTo(1, -21.5, 5, -27.8); g.quadraticCurveTo(2, -27, -1.5, -28.5); fill(g, d.beard, .6); }
  switch (d.hat) {
    case 'turban':
      ellipse(g, .2, -34, 6, 3.8, d.hatColor, 1, -.14);
      stroke(g, [-4.6, -34.5, 0, -32.5, 5, -35.8], shade(d.hatColor, -.25), .7);
      circle(g, .4, -37.4, 1.7, P.vermilion, .6);
      break;
    case 'cap': g.beginPath(); g.arc(.6, -31.5, 4.6, Math.PI, 0); fill(g, d.hatColor, .9); rect(g, -4.4, -32.4, 10, 2, shade(d.hatColor, .4), .6); break;
    case 'hood': g.beginPath(); g.moveTo(-5.5, -25); g.quadraticCurveTo(-7, -38, 3, -35.5); g.quadraticCurveTo(7, -33, 5, -31); g.quadraticCurveTo(-2, -34, -2.5, -25); fill(g, d.hatColor, .9); break;
    case 'straw': poly(g, [-7.5, -32, .6, -39, 8.5, -32], d.hatColor, .9); break;
    case 'official': rect(g, -3.6, -38, 8.4, 5.5, d.hatColor, .9); stroke(g, [-9, -34.5, 9.5, -34.5], P.ink, 1.3); break;
    case 'scarf': g.beginPath(); g.moveTo(-5, -23); g.quadraticCurveTo(-7, -37, 1.5, -35.6); g.quadraticCurveTo(7, -34, 4.6, -31.5); g.quadraticCurveTo(-1, -33, -1.5, -27); fill(g, d.hatColor, .9); break;
  }
  g.restore();
}

export function horse(g: G, step: number, coat: string, rider: Dress | null, walking = true, masked = false): void {
  const far = shade(coat, -.25);
  leg(g, -10, -20, walking ? step + .5 : .1, 20, 2.6, far);
  leg(g, 10, -21, walking ? step + .75 : .04, 21, 2.6, far);
  g.beginPath();
  g.moveTo(-14, -28);
  g.bezierCurveTo(-27, -27, -24, -12, -27, -8);
  g.bezierCurveTo(-18, -12, -18, -22, -13, -23);
  fill(g, P.ink, 0);
  g.beginPath();
  g.moveTo(-15, -27);
  g.bezierCurveTo(-12, -33, -2, -28, 8, -30);
  g.bezierCurveTo(13, -33, 14, -43, 21, -45);
  g.lineTo(23, -50);
  g.lineTo(25, -45);
  g.bezierCurveTo(30, -43, 32, -37, 32, -35);
  g.bezierCurveTo(30, -32, 27, -36, 23, -37);
  g.bezierCurveTo(21, -34, 20, -24, 14, -20);
  g.bezierCurveTo(6, -16, -6, -18, -11, -18);
  g.bezierCurveTo(-17, -20, -17, -24, -15, -27);
  g.closePath();
  fill(g, coat, 1);
  stroke(g, [22, -46, 15, -42, 11, -31], P.ink, 2.6);
  circle(g, 26.5, -41.5, .9, P.ink);
  stroke(g, [30, -36, 24, -41, 14, -34], P.vermilion, .8);
  if (rider) {
    g.save(); g.translate(0, -17); person(g, rider, 'stand'); g.restore();
    if (masked) rect(g, -3.6, -47, 8.6, 3.6, P.ink);
  }
  g.beginPath(); g.moveTo(-9, -30); g.lineTo(8, -30); g.lineTo(9, -19); g.quadraticCurveTo(0, -17, -10, -20); g.closePath(); fill(g, P.lapis, .9);
  stroke(g, [-9, -22, 8.5, -21.5], P.goldHi, 1.4);
  if (rider) { stroke(g, [1, -30, 6, -24, 4, -17], shade(rider.coat, -.3), 3.4); ellipse(g, 5, -16, 2.8, 1.8, P.ink); }
  leg(g, -12, -20, walking ? step : .02, 20, 3, coat);
  leg(g, 13, -21, walking ? step + .25 : -.05, 21, 3, coat);
}

export function dog(g: G, step: number, coat: string, walking = true): void {
  for (const [x, o] of [[-6, .5], [5, 0]] as const) leg(g, x, -8, walking ? step + o : .02, 8, 1.8, shade(coat, -.2));
  stroke(g, [-8, -10, -14, -12, -12, -18], P.ink, 3.4); stroke(g, [-8, -10, -14, -12, -12, -18], coat, 2);
  ellipse(g, 0, -10, 9.5, 4.6, coat, .9);
  circle(g, 10, -14, 4, coat, .9);
  poly(g, [7.5, -17, 8, -22, 11.5, -17.5], shade(coat, -.3), .7);
  ellipse(g, 14, -13, 2.8, 1.9, coat, .7);
  circle(g, 16.4, -13.2, 1, P.ink); circle(g, 11, -15, .7, P.ink);
  stroke(g, [6.5, -10.5, 11, -10], P.vermilion, 1.4);
}

export function wolf(g: G): void {
  dog(g, 0, '#8d8a92', false);
  circle(g, 11, -15, 1.2, P.saffron); circle(g, 11.3, -15, .5, P.ink);
}

export function bird(g: G, x: number, y: number, s: number, flap: number, color: string): void {
  const up = Math.sin(flap * TAU) * 4 * s;
  g.beginPath();
  g.moveTo(x - 8 * s, y - up);
  g.quadraticCurveTo(x - 3 * s, y - 3 * s, x, y);
  g.quadraticCurveTo(x + 3 * s, y - 3 * s, x + 8 * s, y - up);
  g.quadraticCurveTo(x + 3 * s, y - 1 * s, x + 1.5 * s, y + 1.8 * s);
  g.quadraticCurveTo(x, y + 2.6 * s, x - 1.5 * s, y + 1.8 * s);
  g.quadraticCurveTo(x - 3 * s, y - 1 * s, x - 8 * s, y - up);
  fill(g, color, .6);
}

export function falcon(g: G): void {
  ellipse(g, 0, -6, 3.6, 6, '#8a5a37', .8, .25);
  circle(g, 2, -12, 2.8, '#d9c7a4', .8);
  poly(g, [4, -12.5, 7, -11, 4, -10.5], P.saffron, .5);
  circle(g, 2.8, -12.6, .6, P.ink);
  poly(g, [-2, -2, -7, 4, -3, 1], '#8a5a37', .7);
}
