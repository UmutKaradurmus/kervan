/** Oud, ney, frame drum and camel bells, synthesised; the mode of the music follows the road east. */
import { createAudioShell, type AudioHost, type Score } from './shell';
import type { Voices } from './voices';

export type Place = 'menu' | 'town' | 'road' | 'night' | 'storm';
export type Sfx = 'tap' | 'coin' | 'sell' | 'load' | 'depart' | 'good' | 'bad' | 'arrive' | 'win' | 'lose';
export interface Mood { place: Place; /** 0 Anatolia and Persia, 1 the oasis cities, 2 the far east. */ region: number }

/** Steps of each mode in semitones above its root. */
const MODES: readonly (readonly number[])[] = [
  [0, 1, 4, 5, 7, 8, 10, 12, 13, 16], // Hicaz
  [0, 1.6, 3, 5, 7, 8.6, 10, 12, 13.6, 15], // Ussak
  [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], // five notes
];
const ROOTS = [146.83, 164.81, 174.61];
const BEAT = .42;

export class Music implements Score {
  mood: Mood = { place: 'menu', region: 0 };
  private timer: number | undefined;
  private next = 0;
  private beat = 0;
  private degree = 0;

  constructor(private readonly v: Voices, private readonly host: AudioHost) {}

  private hz(degree: number, octave = 1): number {
    const mode = MODES[this.mood.region]!;
    return ROOTS[this.mood.region]! * octave * Math.pow(2, mode[Math.max(0, Math.min(mode.length - 1, degree))]! / 12);
  }

  private pluck(hz: number, level: number, delay: number): void {
    this.v.play(hz, level, 1.1, delay, hz, .004, 'triangle');
    this.v.play(hz * 2.003, level * .35, .45, delay, hz * 2, .003, 'sine');
    this.v.play(hz * 3.01, level * .14, .22, delay, hz * 3, .002, 'sine');
    this.v.play(1900, level * .1, .03, delay, 900, .001, 'noise');
  }
  private ney(hz: number, delay: number, length: number): void {
    this.v.play(hz * .985, .035, length, delay, hz, .28, 'sine');
    this.v.play(hz * 2, .006, length * .8, delay, hz * 2, .35, 'sine');
    this.v.play(hz * 2, .014, length * .7, delay, hz * 2.02, .3, 'noise');
  }
  private dum(delay: number, level: number): void {
    this.v.play(128, level, .3, delay, 64, .003);
    this.v.play(240, level * .4, .07, delay, 140, .002, 'noise');
  }
  private tek(delay: number, level: number): void { this.v.play(2600, level, .07, delay, 1800, .001, 'noise'); }
  bell(delay: number, level = .02): void {
    const base = 780 + Math.random() * 60;
    for (const [ratio, k] of [[1, 1], [2.41, .5], [3.9, .22]] as const) this.v.play(base * ratio, level * k, .7, delay, base * ratio, .002);
  }

  private schedule(delay: number): void {
    const b = this.beat++;
    const { place } = this.mood;
    const bar = b % 8, phrase = Math.floor(b / 32) % 4;
    // A drone of root and fifth, breathing every four bars.
    if (b % 32 === 0) {
      this.v.play(ROOTS[this.mood.region]! / 2, .028, BEAT * 34, delay, undefined, 3, 'sine');
      this.v.play(ROOTS[this.mood.region]! * .75, .014, BEAT * 34, delay, undefined, 4, 'triangle');
    }
    if (place === 'storm') {
      if (b % 4 === 0) { this.v.play(420, .09, BEAT * 6, delay, 900 + Math.random() * 500, 1.2, 'noise'); this.dum(delay, .04); }
      return;
    }
    if (place === 'night') {
      if (Math.random() < .7) this.v.play(3000 + Math.random() * 2500, .012 + Math.random() * .02, .05, delay + Math.random() * BEAT, 1200, .001, 'noise');
      if (b % 16 === 0) this.ney(this.hz(4 - (phrase % 2) * 2), delay, BEAT * 7);
      if (b % 16 === 9) this.ney(this.hz(1 + phrase % 3), delay, BEAT * 5);
      return;
    }
    const walking = place === 'road';
    if (walking) {
      this.v.play(190, bar % 2 ? .022 : .035, .08, delay, 110, .003, 'noise');
      if (bar % 2 === 0) this.bell(delay + .03, .012 + (bar === 0 ? .008 : 0));
    }
    // Frame drum: dum . tek tek dum . tek . in the bazaar and on the road, after the first round.
    if (phrase > 0 || walking) {
      if (bar === 0 || bar === 4) this.dum(delay, walking ? .075 : .05);
      if (bar === 2 || bar === 3 || bar === 6) this.tek(delay, walking ? .03 : .018);
    }
    // The oud wanders, resting often, and comes home at the end of each line.
    const rest = place === 'menu' ? .45 : walking ? .55 : .38;
    if (b % 16 >= 14) return;
    if (b % 16 === 13) { this.degree = phrase % 2 ? 4 : 0; this.pluck(this.hz(this.degree), .1, delay); return; }
    if (Math.random() > rest || bar === 0) {
      const step = Math.random() < .75 ? (Math.random() < .5 ? -1 : 1) : (Math.random() < .5 ? -2 : 2);
      this.degree = Math.max(0, Math.min(8, this.degree + step));
      this.pluck(this.hz(this.degree), .075, delay);
      // The quick double stroke of the plectrum.
      if (Math.random() < .18) this.pluck(this.hz(this.degree), .045, delay + BEAT / 2);
    }
    if (b % 32 === 16 && phrase % 2) this.ney(this.hz(4, 2), delay, BEAT * 6);
  }

  start(): void {
    if (this.timer !== undefined) return;
    this.next = this.v.ctx.currentTime + .08;
    const run = (): void => {
      const now = this.v.ctx.currentTime;
      if (this.next < now) this.next = now + .05;
      while (this.next < now + .35) { this.schedule(this.next - now); this.next += BEAT; }
    };
    this.timer = this.host.setInterval(run, 110);
    run();
  }
  pause(): void {
    if (this.timer !== undefined) this.host.clearInterval(this.timer);
    this.timer = undefined;
  }
  destroy(): void { this.pause(); }

  effect(name: Sfx): void {
    const p = (hz: number, level: number, length: number, delay = 0, end = hz, wave: OscillatorType | 'noise' = 'sine'): void => this.v.play(hz, level, length, delay, end, .004, wave);
    const coins = (n: number, base: number): void => { for (let i = 0; i < n; i++) { p(base * (1 + i * .13), .06, .16, i * .055); p(base * 2.7 * (1 + i * .1), .025, .1, i * .055); } };
    switch (name) {
      case 'tap': p(900, .05, .05, 0, 500, 'triangle'); p(2000, .03, .03, 0, 1200, 'noise'); break;
      case 'coin': coins(2, 1250); p(160, .09, .12, 0, 90); break;
      case 'sell': coins(4, 1500); break;
      case 'load': p(150, .1, .14, 0, 80); p(700, .05, .1, .01, 300, 'noise'); break;
      case 'depart': this.bell(0, .05); this.bell(.18, .04); this.dum(.05, .12); this.dum(.4, .09); break;
      case 'good': [0, 2, 4].forEach((d, i) => this.pluck(this.hz(d, 2), .09, i * .09)); break;
      case 'bad': this.dum(0, .14); this.pluck(this.hz(1), .1, .08); this.pluck(this.hz(0), .1, .36); break;
      case 'arrive': [0, 4, 3, 4].forEach((d, i) => this.pluck(this.hz(d, 2), .08, i * .13)); this.bell(.5, .03); break;
      case 'win': [0, 2, 3, 4, 3, 4, 7].forEach((d, i) => { this.pluck(this.hz(d, 2), .1, i * .17); if (i % 2 === 0) this.dum(i * .17, .09); }); this.ney(this.hz(7, 2), 1.2, 2.6); for (let i = 0; i < 4; i++) this.bell(1.2 + i * .2, .03); break;
      case 'lose': this.ney(this.hz(4), 0, 1.6); this.ney(this.hz(1), .9, 1.6); this.ney(this.hz(0), 1.9, 2.4); this.dum(0, .1); break;
    }
  }
}

export function createAudio() {
  const shell = createAudioShell((voices, host) => new Music(voices, host));
  return {
    unlock: () => shell.unlock(),
    suspend: () => shell.suspend(),
    resume: () => shell.resume(),
    setMuted: (m: boolean) => shell.setMuted(m),
    get muted() { return shell.muted; },
    mood(mood: Mood): void { const score = shell.silent; if (score) score.mood = mood; },
    sfx(name: Sfx): void { shell.score?.effect(name); },
    destroy: () => shell.destroy(),
  };
}
