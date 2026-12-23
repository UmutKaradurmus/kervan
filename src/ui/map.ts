/** The painted chart of the road, for the choosing of ways and the travel scroll. */
import type { Lang } from '../contracts';
import { TOWNS } from '../core';
import { TOWN_NAMES } from './strings';

const X = (i: number): number => 40 + TOWNS[i]!.x * 920;
const Y = (i: number): number => 40 + TOWNS[i]!.y * 420;

function line(a: number, b: number, k: number): string {
  const mx = (X(a) + X(b)) / 2, my = (Y(a) + Y(b)) / 2 + (k % 2 ? 26 : -26);
  return `M${X(a)} ${Y(a)}Q${mx} ${my} ${X(b)} ${Y(b)}`;
}

export function mapSvg(lang: Lang, path: readonly number[], next: readonly number[] = []): string {
  const here = path[path.length - 1]!;
  const peaks = (x: number, y: number): string => `<path d="M${x} ${y}l22-34l12 18l10-14l20 30z" fill="#b59bb8" stroke="#2d2320" stroke-width="1.500"/><path d="M${x + 13} ${y - 20}l9-14l8 12l-8-3z" fill="#fbf5e4"/>`;
  const sea = (d: string): string => `<path d="${d}" fill="#6fa9b8" stroke="#22478c" stroke-width="2"/>`;
  const waves = (x: number, y: number): string => `<path d="M${x} ${y}q8 8 16 0q8 8 16 0q8 8 16 0" fill="none" stroke="#e8f4ee" stroke-width="2"/>`;
  const tree = (x: number, y: number): string => `<path d="M${x} ${y}q-12-10 0-32q12 22 0 32z" fill="#4f6e3c" stroke="#2d2320" stroke-width="1"/>`;
  let body = `<rect width="1000" height="500" fill="#f3e2bb"/>`;
  body += `<path d="M420 120q190-50 330 20t250 0V250q-130 50-250 0t-330-30z" fill="#e9c87f" opacity=".6"/>`;
  body += sea('M0 0H190q30 40-30 60q-70 10-90 40q-30 20-70-6z') + waves(40, 40) + sea('M250 40q50 0 46 60q-30 30-10 80q-20 40-52 6q-4-40 6-60q-20-50 10-86z') + waves(235, 100) + sea('M420 40q40-14 60 14q-14 36-50 22z');
  body += peaks(90, 250) + peaks(300, 330) + peaks(620, 220) + peaks(680, 250) + peaks(600, 420) + peaks(760, 470) + peaks(100, 420);
  for (const [x, y] of [[80, 320], [106, 332], [380, 440], [404, 430], [520, 440], [850, 120], [874, 134], [900, 380]] as const) body += tree(x, y);
  body += next.map((t, k) => `<path d="${line(here, t, k)}" fill="none" stroke="#2d2320" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>`).join('');
  for (let i = 1; i < path.length; i++) body += `<path d="${line(path[i - 1]!, path[i]!, i)}" fill="none" stroke="#c4452d" stroke-width="7" stroke-linecap="round"/>`;
  TOWNS.forEach((_, i) => {
    const seen = path.includes(i), near = next.includes(i) || i === here || i === TOWNS.length - 1 || i === 0;
    body += `<circle cx="${X(i)}" cy="${Y(i)}" r="${seen || near ? 12 : 8}" fill="${i === here ? '#c4452d' : seen ? '#22478c' : '#f7ecd0'}" stroke="#2d2320" stroke-width="3"/>`;
    if (seen || near) {
      // The last two towns sit close: their names part ways.
      const up = i === TOWNS.length - 2 || (i !== TOWNS.length - 1 && i % 2 === 0);
      const anchor = i === 0 ? 'start' : i === TOWNS.length - 1 ? 'end' : 'middle';
      body += `<text x="${X(i) + (i === 0 ? -14 : i === TOWNS.length - 1 ? 16 : 0)}" y="${Y(i) + (up ? -22 : 40)}" text-anchor="${anchor}">${TOWN_NAMES[lang][i]!.replace('\'', '’')}</text>`;
    }
  });
  return `<svg class="map" viewBox="0 0 1000 500" aria-hidden="true">${body}<rect x="6" y="6" width="988" height="488" fill="none" stroke="#c79a3b" stroke-width="6"/></svg>`;
}
