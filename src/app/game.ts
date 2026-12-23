/** Puts the journey, the painting, the words and the music together. */
import type { Lang, RunRecord, Screen } from '../contracts';
import {
  act as apply, BUY, CAMEL, CHOOSE, createRun, dailySeed, DEPART, encode, EVENTS, FINISH, GUARD, HIRE, loads, capacity, MAX_RECORDING,
  NEXT, playOut, REST, restore, RULES_VERSION, SELL, SUPPLY, TOWNS, type Mode, type Run,
} from '../core';
import { createAudio } from '../audio';
import { createRenderer, type Renderer, type Scene } from '../render';
import { createUi, type Model, type Tab } from '../ui';
import { toBase64 } from './base64';
import { createEmbed } from './embed';
import { parseParams, randomSeed } from './params';
import { bytesOf, createSaves, newStamp, type Slot } from './saves';
import { createStore } from './store';

/** Seconds the caravan is seen walking when it leaves a town, and between two meetings. */
const LEG = 2.8;
const BETWEEN = 1.5;
/** A result must not be dismissed by the tap that ended the journey. */
const RESULT_GUARD = 450;
const GRACE_MS = 55 * 60_000;
const TABS: readonly Tab[] = ['market', 'caravan', 'notes', 'roads'];

export interface Game { destroy(): void }

interface Settings { lang: Lang | null; muted: boolean; motion: boolean | null }

const utcDay = (at = Date.now()): string => new Date(at).toISOString().slice(0, 10);
const object = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null && !Array.isArray(v) ? v as Record<string, unknown> : {});
const whole = (v: unknown): number => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : 0);

export function createGame(canvas: HTMLCanvasElement, root: HTMLElement): Game {
  const params = parseParams(location.search);
  const store = createStore(() => window.localStorage);
  const saves = createSaves(store);
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');

  const stored = object(store.read('settings'));
  const settings: Settings = {
    lang: stored.lang === 'tr' || stored.lang === 'en' ? stored.lang : null,
    muted: stored.muted === true,
    motion: typeof stored.motion === 'boolean' ? stored.motion : null,
  };
  const save = (): void => store.write('settings', settings);

  let lang: Lang = params.lang ?? settings.lang ?? (navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en');
  let reducedMotion = settings.motion ?? motionQuery.matches;
  let screen: Screen = 'menu';
  let run: Run | null = null;
  /** The day a daily journey started on; it keeps it past midnight. */
  let day: string | null = null;
  let practice = false;
  let tab: Tab = 'market';
  let travel: { left: number; to: number } | null = null;
  let how = false;
  let record: RunRecord | null = null;
  let submitted = false;
  let newBest = false;
  let resultAt = 0;
  let hostLeaderboard = false;
  let hostPaused = false;
  let manual = false;
  let renderer: Renderer | null = null;
  let frameId = 0;
  let last = 0;
  let dirty = true;
  let destroyed = false;
  /** The stamp this tab last left on the slot of the run it holds. */
  let stamp = '';
  /** The dates on which anything offered on screen depends. */
  let dates = '';

  const audio = createAudio();
  audio.setMuted(settings.muted);

  // ---- What is remembered ----
  const best = (): number => whole(object(store.read('best')).score);
  const firstJourney = (): boolean => object(store.read('seen')).journey !== true;

  const yesterday = (): string => utcDay(Date.now() - GRACE_MS);

  /** The slot the run in hand belongs to. */
  const slotOf = (r: Run): Slot | null => (r.mode === 'daily' ? saves.daily(day!) : saves.read(r.phase === 'over' && saves.read('last')?.stamp === stamp ? 'last' : 'journey'));

  /** Another tab has moved this journey on since we last wrote it. */
  function stale(): boolean {
    if (!run || practice) return false;
    // A free journey finished elsewhere is gone from its slot altogether.
    return slotOf(run)?.stamp !== stamp;
  }

  /** Written at every decision, so that a closed tab loses nothing. */
  function persist(): void {
    const r = run;
    if (!r || practice) return;
    stamp = newStamp();
    const over = r.phase === 'over';
    const slot: Slot = { seed: r.seed, data: toBase64(encode(r)), score: over ? r.score : null, submitted: false, seen: false, stamp };
    if (r.mode === 'daily') saves.writeDaily(day!, slot);
    else if (over) { saves.write('last', slot); saves.write('journey', null); } else saves.write('journey', slot);
  }

  /** Notes on a finished journey that it was shown or sent. */
  function mark(change: Partial<Pick<Slot, 'seen' | 'submitted'>>): void {
    const r = run;
    if (!r || practice || r.phase !== 'over') return;
    const slot = slotOf(r);
    if (!slot || slot.data !== toBase64(encode(r))) return;
    stamp = newStamp();
    const next = { ...slot, ...change, stamp };
    if (r.mode === 'daily') saves.writeDaily(day!, next); else saves.write('last', next);
  }

  const restored = (mode: Mode, slot: Slot): Run | null => restore(mode, slot.seed, bytesOf(slot));

  /** A free journey under way. */
  function unfinished(): Run | null {
    const slot = saves.read('journey');
    const r = slot && restored('endless', slot);
    return r && r.phase !== 'over' && r.tape.length ? r : null;
  }

  /** A finished free journey that still has something to show or to send. */
  function pending(): Slot | null {
    const slot = saves.read('last');
    return slot && slot.score !== null && (!slot.seen || (hostLeaderboard && !slot.submitted && slot.score > 0)) ? slot : null;
  }

  /** Yesterday's caravan, for the hour after midnight in which its score is still taken. */
  function late(): Slot | null {
    const d = yesterday();
    if (d === utcDay()) return null;
    const slot = saves.daily(d);
    return slot && (slot.score === null || (hostLeaderboard && !slot.submitted && slot.score > 0)) ? slot : null;
  }

  // ---- Drawing ----
  function scene(): Scene {
    const r = run;
    const company = {
      camels: r?.camels ?? 3, guard: r?.guard ?? 0, companions: r?.companions ?? [], dog: r?.flags.includes('dog') ?? false,
      load: r ? Math.min(3, Math.ceil(loads(r) / Math.max(1, capacity(r)) * 3)) : 2,
    };
    if (!r || screen === 'menu') return { kind: 'town', town: 10, ...company, camels: 4 };
    const col = TOWNS[r.town]!.col;
    const road = r.kinds[r.kinds.length - 1] ?? 'valley';
    if (travel) return { kind: 'road', road, snow: false, col, seed: r.seed % 997, walking: true, pic: null, event: '', ...company };
    if (r.phase === 'event' || r.phase === 'outcome') {
      const h = EVENTS[r.phase === 'event' ? r.queue[0]! : r.outcome!.ev]!;
      return { kind: 'road', road, snow: h.pic === 'snow', col, seed: r.seed % 997, walking: false, pic: h.pic, event: h.id, ...company };
    }
    return { kind: 'town', town: r.town, ...company };
  }

  function model(): Model {
    const daily = saves.daily(utcDay());
    const inMenu = screen === 'menu';
    const old = inMenu ? late() : null;
    return {
      screen, lang, muted: audio.muted, reducedMotion, run, tab, travelling: travel?.to ?? null, how,
      menu: {
        resume: inMenu && unfinished() !== null, daily: !daily ? 'new' : daily.score === null ? 'running' : 'done', dailyScore: daily?.score ?? 0,
        best: best(), last: inMenu ? pending()?.score ?? null : null, yesterday: old !== null,
      },
      result: { canSubmit: canSubmit(), submitted, record: newBest, practice },
      firstJourney: firstJourney(),
    };
  }

  function mood(): void {
    const col = run ? TOWNS[run.town]!.col : 0;
    const region = col < 4 ? 0 : col < 7 ? 1 : 2;
    const sc = scene();
    const place = !run || screen === 'menu' ? 'menu' : sc.kind === 'town' ? 'town' : sc.walking ? 'road' : sc.pic === 'storm' ? 'storm' : sc.pic === 'camp' || sc.pic === 'stars' ? 'night' : 'road';
    audio.mood({ place, region: screen === 'menu' ? 1 : region });
  }

  /** Words first, then the painting fits itself into the space they leave. */
  function refresh(): void {
    dirty = false;
    const m = model();
    ui.render(m);
    if (!renderer) return;
    renderer.resize(innerWidth, innerHeight, devicePixelRatio || 1, ui.painting());
    renderer.show(scene());
    mood();
  }

  // ---- Screens ----
  function go(next: Screen): void {
    screen = next;
    hostPaused = false;
    how = false;
    if (next === 'paused') audio.suspend(); else if (!document.hidden) audio.resume();
    refresh();
  }
  function pause(): void { if (screen === 'playing') go('paused'); }
  function resume(): void { if (screen === 'paused') go('playing'); }

  function toMenu(): void {
    // A journey that ended on the road is told before anything else.
    if (run?.phase === 'over' && travel) { travel = null; showResult(); return; }
    run = null;
    travel = null;
    go('menu');
  }

  function begin(next: Run, nextDay: string | null, isPractice: boolean): void {
    // Inside an iframe, keys only arrive once the frame has focus.
    window.focus();
    audio.unlock();
    run = next;
    day = nextDay;
    practice = isPractice;
    tab = 'market';
    travel = null;
    record = null;
    submitted = false;
    newBest = false;
    persist();
    go('playing');
    audio.sfx('arrive');
    if (next.phase === 'over') conclude();
  }

  function startMode(mode: Mode, seed: number): void {
    if (mode === 'daily') begin(createRun('daily', dailySeed(utcDay())), utcDay(), false);
    else begin(createRun('endless', seed), null, false);
  }

  /** Takes up a stored journey: to travel on, or to read its scroll again. */
  function open(mode: Mode, slot: Slot, slotDay: string | null): boolean {
    const r = restored(mode, slot);
    if (!r) return false;
    stamp = slot.stamp;
    if (r.phase !== 'over') { begin(r, slotDay, false); return true; }
    run = r;
    day = slotDay;
    practice = false;
    travel = null;
    tab = 'market';
    newBest = false;
    submitted = slot.submitted;
    record = toRecord(r);
    showResult();
    return true;
  }

  function playDaily(): void {
    const today = utcDay();
    const slot = saves.daily(today);
    if (!slot || !open('daily', slot, today)) begin(createRun('daily', dailySeed(today)), today, false);
  }

  function toRecord(r: Run): RunRecord | null {
    if (r.score <= 0 || practice) return null;
    const bytes = encode(r);
    if (bytes.length > MAX_RECORDING) return null;
    return { rules: RULES_VERSION, mode: r.mode, day: r.mode === 'daily' ? day : null, seed: r.seed, score: r.score, data: toBase64(bytes) };
  }

  function canSubmit(): boolean {
    if (!hostLeaderboard || !record) return false;
    return record.day === null || record.day === utcDay() || record.day === utcDay(Date.now() - GRACE_MS);
  }

  /** The journey has just ended: keep what was won at once, the walk and the scroll come after. */
  function conclude(): void {
    const r = run!;
    record = toRecord(r);
    newBest = !practice && r.score > best();
    if (newBest) store.write('best', { score: r.score });
    store.write('seen', { journey: true });
    if (!practice) post({ source: 'kervan', type: 'gameover', score: r.score });
    if (!travel) showResult();
  }

  function showResult(): void {
    resultAt = performance.now();
    mark({ seen: true });
    go('result');
    audio.sfx(run!.end === 'arrived' ? 'win' : 'lose');
  }

  // ---- Decisions ----
  function decide(code: number, a = 0, b = 0): boolean {
    const r = run;
    if (!r || screen !== 'playing') return false;
    if (stale()) { toMenu(); return false; }
    const before = r.phase;
    if (!apply(r, code, a, b)) return false;
    if (code === BUY) audio.sfx('coin'); else if (code === SELL) audio.sfx('sell');
    else if (code === SUPPLY || code === CAMEL || code === GUARD || code === HIRE || code === REST) audio.sfx('load');
    else if (code === CHOOSE) { const fx = r.outcome!.fx; audio.sfx(r.outcome!.ok && (fx.camels ?? 0) >= 0 && (fx.morale ?? 0) >= 0 ? 'good' : 'bad'); }
    if (code === DEPART) {
      audio.sfx('depart');
      tab = 'market';
      travel = { left: reducedMotion ? .4 : LEG, to: r.target };
    } else if (code === NEXT && before === 'outcome' && r.phase !== 'over') {
      travel = { left: reducedMotion ? .2 : BETWEEN, to: r.phase === 'town' ? r.town : r.target };
    }
    persist();
    if (r.phase === 'over') conclude();
    dirty = true;
    return true;
  }

  function arrive(): void {
    if (!travel) return;
    travel = null;
    if (!run) return;
    if (run.phase === 'over') { showResult(); return; }
    if (run.phase === 'town') audio.sfx('arrive');
    refresh();
  }

  function command(name: string, a: number): void {
    audio.unlock();
    if (screen === 'result' && performance.now() - resultAt < RESULT_GUARD) return;
    switch (name) {
      case 'play': startMode('endless', params.seed ?? randomSeed()); return;
      case 'continue': { const slot = saves.read('journey'); if (slot) open('endless', slot, null); return; }
      case 'last': { const slot = pending(); if (slot) open('endless', slot, null); return; }
      case 'yesterday': { const slot = late(); if (slot) open('daily', slot, yesterday()); return; }
      case 'daily': playDaily(); return;
      case 'practice': begin(createRun('daily', dailySeed(utcDay())), utcDay(), true); return;
      case 'pause': audio.sfx('tap'); pause(); return;
      case 'resume': resume(); return;
      case 'menu': toMenu(); return;
      case 'how': how = !how; break;
      case 'mute': mute(!audio.muted, true); break;
      case 'motion': reducedMotion = !reducedMotion; settings.motion = reducedMotion; save(); renderer?.setReducedMotion(reducedMotion); break;
      case 'lang': lang = lang === 'tr' ? 'en' : 'tr'; settings.lang = lang; save(); break;
      case 'submit': if (record && canSubmit() && !submitted) { post({ source: 'kervan', type: 'submit', ...record }); submitted = true; mark({ submitted: true }); } break;
      case 'tab': tab = TABS[a] ?? 'market'; break;
      case 'hurry': arrive(); return;
      case 'buy': decide(BUY, a, 1); break;
      case 'sell': decide(SELL, a, 1); break;
      case 'supply': decide(SUPPLY, a); break;
      case 'camel': decide(CAMEL, a); break;
      case 'guard': decide(GUARD, a); break;
      case 'hire': decide(HIRE); break;
      case 'rest': decide(REST); break;
      case 'depart': decide(DEPART, a); return void refresh();
      case 'choose': decide(CHOOSE, a); break;
      case 'next': decide(NEXT); break;
      case 'finish': decide(FINISH); return;
      default: return;
    }
    if (name === 'how' || name === 'tab') audio.sfx('tap');
    refresh();
  }

  function mute(on: boolean, keep: boolean): void {
    audio.setMuted(on);
    if (keep) { settings.muted = on; save(); }
    dirty = true;
  }

  const ui = createUi(root, command);

  // ---- Keys ----
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // A held key must not walk on through the screens it opens. Only the arrows may repeat.
    if (e.repeat && !e.key.startsWith('Arrow')) { if (e.key !== 'Tab') e.preventDefault(); return; }
    audio.unlock();
    const key = e.key.toLowerCase();
    if (key === 'escape' || key === 'p') {
      if (how) command('how', 0);
      else if (screen === 'playing') pause();
      else if (screen === 'paused') resume();
    } else if (key === 'm') {
      mute(!audio.muted, true);
      refresh();
    } else if (/^[1-4]$/.test(key) && screen === 'playing' && !travel && run) {
      if (run.phase === 'event') command('choose', Number(key) - 1);
      else if (run.phase === 'town' && tab === 'roads') command('depart', Number(key) - 1);
      else if (run.phase === 'town') command('tab', Number(key) - 1);
    } else if (key.startsWith('arrow')) {
      const scope = root.querySelector<HTMLElement>('.veil:not([hidden])') ?? root;
      const all = Array.from(scope.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')).filter((b) => b.offsetParent);
      const at = all.indexOf(document.activeElement as HTMLButtonElement);
      const step = key === 'arrowup' || key === 'arrowleft' ? -1 : 1;
      all[at < 0 ? 0 : (at + step + all.length) % all.length]?.focus();
    } else return;
    e.preventDefault();
  }, { signal });

  // ---- Page ----
  const post = createEmbed(window, (m) => {
    if (m.type === 'host') { hostLeaderboard = m.leaderboard; dirty = true; }
    else if (m.type === 'mute') { mute(m.muted, false); refresh(); }
    else if (m.type === 'pause') { if (screen === 'playing') { pause(); hostPaused = true; } }
    else if (hostPaused && !document.hidden) resume();
  }, signal);

  document.addEventListener('visibilitychange', () => {
    dirty = true;
    if (document.hidden) { pause(); audio.suspend(); } else if (screen !== 'paused') audio.resume();
  }, { signal });
  window.addEventListener('blur', () => pause(), { signal });
  window.addEventListener('pagehide', () => pause(), { signal });
  // Another tab wrote something: what the menu offers may have changed.
  window.addEventListener('storage', () => { dirty = true; }, { signal });
  window.addEventListener('pointerdown', () => audio.unlock(), { signal });
  window.addEventListener('resize', () => { dirty = true; }, { signal });
  motionQuery.addEventListener('change', () => {
    if (settings.motion === null) { reducedMotion = motionQuery.matches; renderer?.setReducedMotion(reducedMotion); dirty = true; }
  }, { signal });

  function frame(now: number): void {
    frameId = requestAnimationFrame(frame);
    const dt = Math.min(1, Math.max(0, (now - last) / 1000));
    last = now;
    try {
      // Offers and the save button expire with the date.
      const today = `${utcDay()} ${yesterday()}`;
      if (today !== dates) { dates = today; dirty = true; }
      if (dirty) refresh();
      if (travel && screen === 'playing' && !manual && (travel.left -= dt) <= 0) arrive();
      renderer!.render(screen === 'paused' ? 0 : Math.min(dt, .1));
    } catch (err) {
      cancelAnimationFrame(frameId);
      screen = 'crashed';
      run = null;
      ui.render(model());
      audio.suspend();
      throw err;
    }
  }

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(frameId);
    lifetime.abort();
    audio.destroy();
    ui.destroy();
    renderer?.destroy();
    delete window.__game;
  }

  try {
    renderer = createRenderer(canvas, { reducedMotion });
  } catch (err) {
    console.error(err);
    screen = 'unsupported';
    ui.render(model());
    return { destroy };
  }
  canvas.setAttribute('aria-hidden', 'true');
  refresh();

  if (params.test) {
    window.__game = {
      get screen() { return screen; },
      snapshot: () => (run ? structuredClone(run) : null),
      setManual: (on) => { manual = on; },
      start: (mode, seed) => startMode(mode === 'daily' ? 'daily' : 'endless', seed ?? params.seed ?? randomSeed()),
      tick: (n) => {
        if (travel && (travel.left -= n / 60) <= 0) arrive();
      },
      autoplay: () => {
        if (!run) return;
        if (screen === 'paused') resume();
        playOut(run, 'cautious');
        travel = null;
        persist();
        if (run.phase === 'over') conclude();
      },
    };
  }

  last = performance.now();
  frameId = requestAnimationFrame(frame);
  post({ source: 'kervan', type: 'ready' });
  return { destroy };
}

