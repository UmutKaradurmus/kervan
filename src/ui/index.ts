/** The cartouches: everything with words on it. The painting itself shows through `.slot`. */
import type { Lang, Screen } from '../contracts';
import {
  BASE_PRICE, buyPrice, CAMEL_PRICE, CAMEL_SELL, canChoose, capacity, CHANGAN, COMPANION_PRICE, EVENTS, foodNeed, forHire, GOODS,
  GUARD_PRICE, GUARD_WAGE, lacksRoom, loads, lodging, roadDays, MAX_CAMELS, MAX_COMPANIONS, MAX_GUARDS, MAX_SUPPLIES, odds, reached, REST_PRICE, roads,
  SEASON_DAYS, sellPrice, supplyPrice, tally, TOWNS, type Fx, type Run,
} from '../core';
import { COMPANION_ICONS, GOOD_ICONS, ICON } from './icons';
import { mapSvg } from './map';
import { STORY } from './story';
import { COMPANION_TEXT, GOOD_LOWER, GOOD_NAMES, TOWN_LINES, TOWN_NAMES, UI, type Key } from './strings';

export type Tab = 'market' | 'caravan' | 'notes' | 'roads';

export interface Model {
  screen: Screen;
  lang: Lang;
  muted: boolean;
  reducedMotion: boolean;
  run: Run | null;
  tab: Tab;
  /** Set while the caravan walks between decisions: the town it is bound for. */
  travelling: number | null;
  how: boolean;
  menu: { resume: boolean; daily: 'new' | 'running' | 'done'; dailyScore: number; best: number; last: number | null; yesterday: boolean };
  result: { canSubmit: boolean; submitted: boolean; record: boolean; practice: boolean };
  firstJourney: boolean;
}

export interface Ui {
  render(model: Model): void;
  /** The rectangle left open for the painting. */
  painting(): { x: number; y: number; w: number; h: number };
  destroy(): void;
}

export type Act = (act: string, a: number, b: number) => void;

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export function createUi(root: HTMLElement, act: Act): Ui {
  root.innerHTML = '<div class="board"><header class="hud"></header><div class="slot"><div class="caption"></div></div><main class="panel"></main></div><div class="veil" hidden></div><div class="live" role="status" aria-live="polite"></div>';
  const [board, veil, live] = Array.from(root.children) as HTMLElement[];
  const hud = board!.querySelector<HTMLElement>('.hud')!;
  const slot = board!.querySelector<HTMLElement>('.slot')!;
  const caption = slot.firstElementChild as HTMLElement;
  const panel = board!.querySelector<HTMLElement>('.panel')!;
  const lifetime = new AbortController();
  const { signal } = lifetime;
  let place = '';
  let hold = 0;
  let held = false;
  let model: Model;

  let s = UI.en;
  const fmt = (key: Key, v: Record<string, string | number> = {}): string => {
    const forms = s[key].split('|');
    const one = String(v.n ?? '').replace(/\D/g, '') === '1';
    return forms[one ? 0 : forms.length - 1]!.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));
  };
  const town = (i: number): string => TOWN_NAMES[model.lang][i]!;
  const good = (i: number): string => GOOD_NAMES[model.lang][i]!;

  const button = (action: string, label: string, opts: { a?: number; b?: number; cls?: string; off?: boolean; hold?: boolean; aria?: string } = {}): string =>
    `<button type="button" data-act="${action}" data-a="${opts.a ?? 0}" data-b="${opts.b ?? 0}" data-key="${action}-${opts.a ?? 0}-${opts.b ?? 0}"`
    + `${opts.hold ? ' data-hold' : ''}${opts.off ? ' disabled' : ''}${opts.cls ? ` class="${opts.cls}"` : ''}${opts.aria ? ` aria-label="${esc(opts.aria)}"` : ''}>${label}</button>`;

  const fire = (el: HTMLElement): void => act(el.dataset.act!, Number(el.dataset.a), Number(el.dataset.b));
  /** Ends the hold in progress and takes its listeners away. */
  let release = (): void => {};
  root.addEventListener('pointerdown', (e) => {
    const el = (e.target as Element).closest<HTMLButtonElement>('button[data-hold]');
    // A second finger elsewhere leaves the first one's hold alone.
    if (hold && !el) return;
    release();
    held = false;
    if (!el || el.disabled || e.button > 0) return;
    const { pointerId, clientX: x, clientY: y } = e;
    const gesture = new AbortController();
    let n = 0;
    const repeat = (): void => {
      held = true;
      const current = panel.querySelector<HTMLButtonElement>(`[data-key="${el.dataset.key}"]`);
      if (!current || current.disabled) return;
      fire(current);
      hold = window.setTimeout(repeat, ++n > 6 ? 55 : 110);
    };
    hold = window.setTimeout(repeat, 380);
    release = () => { window.clearTimeout(hold); hold = 0; gesture.abort(); };
    const own = (ev: PointerEvent): void => { if (ev.pointerId === pointerId) release(); };
    window.addEventListener('pointerup', own, { signal: gesture.signal });
    window.addEventListener('pointercancel', own, { signal: gesture.signal });
    window.addEventListener('pointermove', (m) => { if (m.pointerId === pointerId && Math.abs(m.clientX - x) + Math.abs(m.clientY - y) > 14) release(); }, { signal: gesture.signal });
    window.addEventListener('blur', () => release(), { signal: gesture.signal });
  }, { signal });
  root.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
  root.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLButtonElement>('button[data-act]');
    // A held button has already done its work.
    if (el && !el.disabled && !(held && e.detail > 0)) fire(el);
    held = false;
  }, { signal });

  // ---- Pieces ----
  function chips(fx: Fx): string {
    const out: string[] = [];
    const add = (icon: string, n: number, key: Key, bad = n < 0, extra: Record<string, string> = {}): void => {
      const text = fmt(key, { n: `${n > 0 && !s[key].startsWith('+') ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`, ...extra });
      out.push(`<li class="${bad ? 'bad' : 'good'}">${icon}<span>${text}</span></li>`);
    };
    if (fx.gold) add(ICON.gold, fx.gold, 'silverN');
    if (fx.food) add(ICON.food, fx.food, 'sacks');
    if (fx.days) add(ICON.day, fx.days, 'daysN', fx.days > 0);
    if (fx.camels) add(ICON.camel, fx.camels, 'camelN');
    if (fx.morale) add(ICON.morale, fx.morale, 'moraleN');
    if (fx.guard) add(ICON.guard, fx.guard, 'guardN');
    if (fx.cargo) add(ICON.food, fx.cargo, 'loadsN');
    if (fx.good && fx.good[1]) add(GOOD_ICONS[fx.good[0]]!, fx.good[1], 'goodN', fx.good[1] < 0, { good: GOOD_LOWER[model.lang][fx.good[0]]! });
    if (fx.tales) out.push(`<li class="good">✦<span>${fmt('taleN', { n: fx.tales })}</span></li>`);
    return out.length ? `<ul class="chips">${out.join('')}</ul>` : `<p class="small">${s.nothing}</p>`;
  }

  function hudHtml(r: Run): string {
    const stat = (icon: string, label: string, value: string, warn = false): string =>
      `<li class="${warn ? 'warn' : ''}" title="${label}">${icon}<b>${value}</b><span>${label}</span></li>`;
    return `<ul class="stats">${stat(ICON.gold, s.gold, String(r.gold))}${stat(ICON.day, s.day, `${r.days}<i>/${SEASON_DAYS}</i>`, r.days > SEASON_DAYS - 25)}`
      + `${stat(ICON.food, s.food, String(r.food), r.food < 6)}${stat(ICON.camel, s.camels, String(r.camels), r.camels < 2)}`
      + `${stat(ICON.morale, s.morale, String(r.morale), r.morale < 30)}${r.guard ? stat(ICON.guard, s.guard, String(r.guard)) : ''}</ul>`
      + (model.screen === 'result' ? '' : button('pause', ICON.pause, { cls: 'round', aria: s.pause }));
  }

  function menuHtml(): string {
    const m = model.menu;
    return `<div class="menu"><h1>${s.title}</h1><div class="flourish" aria-hidden="true">❧ ✦ ❧</div><p class="tagline">${s.tagline}</p>`
      + (m.resume ? button('continue', s.resumeRun, { cls: 'big' }) : '')
      + button('play', s.play, { cls: m.resume ? 'big alt' : 'big' })
      + (m.last === null ? '' : button('last', fmt('lastRun', { n: m.last }), { cls: 'wide' }))
      + (m.yesterday ? button('yesterday', s.yesterday, { cls: 'wide' }) : '')
      + button('daily', m.daily === 'done' ? fmt('dailyDone', { n: m.dailyScore }) : m.daily === 'running' ? s.dailyRunning : s.daily, { cls: 'big alt' })
      + (m.daily === 'done' ? button('practice', s.practice, { cls: 'plain' }) : `<p class="small">${s.dailyNote}</p>`)
      + `<div class="row">${button('how', s.how)}${button('mute', model.muted ? s.soundOff : s.soundOn)}${button('lang', s.langSwitch)}</div>`
      + (m.best ? `<p class="small">${fmt('best', { n: m.best })}</p>` : '') + '</div>';
  }

  function tip(r: Run): string {
    if (!model.firstJourney || r.path.length > 2) return '';
    if (r.phase === 'event') return `<p class="tip">${s.tipEvent}</p>`;
    if (model.tab === 'roads') return `<p class="tip">${s.tipRoad}</p>`;
    if (r.path.length === 1) {
      const next = roads(r).map((x) => x.to);
      for (const to of next) {
        const g = TOWNS[r.town]!.makes.find((m) => TOWNS[to]!.craves.includes(m));
        if (g !== undefined) return `<p class="tip">${fmt('tipMarket', { good: GOOD_LOWER[model.lang][g]!, town: town(to) })}</p>`;
      }
    }
    return `<p class="tip">${s.tipSell}</p>`;
  }

  function market(r: Run): string {
    const rows = GOODS.map((_, g) => {
      const buy = buyPrice(r, g), sell = sellPrice(r, g), have = r.cargo[g]!;
      const ratio = buy / BASE_PRICE[g]!;
      const tag = ratio < .8 ? `<em class="cheap">▼ ${s.cheap}</em>` : ratio > 1.25 ? `<em class="dear">▲ ${s.dear}</em>` : `<em>● ${s.fair}</em>`;
      const paid = have ? Math.round(r.paid[g]! / have) : 0;
      const before = r.seen ? ` · ${fmt('before', { town: town(r.seen.town), n: r.seen.prices[g]! })}` : '';
      return `<li class="${have ? 'own' : ''}"><i class="icon">${GOOD_ICONS[g]}</i>`
        + `<div class="what"><b>${good(g)}</b> ${tag}<span>${fmt('buyAt', { n: buy })} · ${fmt('sellAt', { n: sell })}${have ? ` · <u class="${sell > paid ? 'up' : 'down'}">${fmt('avg', { n: paid })}</u>` : ''}${before}</span></div>`
        + `<strong>${have || ''}</strong>`
        + button('sell', '−', { a: g, off: !have, hold: true, cls: 'step', aria: `${s.sell}: ${good(g)}` })
        + button('buy', '+', { a: g, off: r.gold < buy || loads(r) >= capacity(r), hold: true, cls: 'step plus', aria: `${s.buy}: ${good(g)}` })
        + '</li>';
    }).join('');
    const bar = `<div class="load"><span>${fmt('loads', { n: loads(r), m: capacity(r) })}</span><i style="--f:${capacity(r) ? loads(r) / capacity(r) : 0}"></i></div>`;
    return `${bar}${r.camels ? '' : `<p class="tip">${s.onFoot}</p>`}<ul class="goods">${rows}</ul>`;
  }

  function caravanTab(r: Run): string {
    const need = roads(r).map((x) => foodNeed(r, x));
    const want = Math.min(MAX_SUPPLIES, Math.max(0, ...need) + 2);
    const price = supplyPrice(r);
    const item = (icon: string, title: string, hint: string, value: string, controls: string): string =>
      `<li><i class="icon">${icon}</i><div class="what"><b>${title}</b><span>${hint}</span></div><strong>${value}</strong>${controls}</li>`;
    let html = r.camels ? '<ul class="goods">' : `<p class="tip">${s.onFoot}</p><ul class="goods">`;
    html += item(ICON.food, s.supplies, fmt('suppliesHint', { n: price }), String(r.food),
      button('supply', '+', { a: 1, off: r.gold < price || r.food >= MAX_SUPPLIES, hold: true, cls: 'step plus', aria: `${s.buy}: ${s.supplies}` }));
    const fill = Math.min(want - r.food, Math.floor(r.gold / price));
    if (need.length && fill > 0) html += `<li class="wide">${button('supply', `${fmt('fill', { n: r.food + fill })} (${fmt('silverN', { n: fill * price })})`, { a: fill })}</li>`;
    html += item(ICON.camel, s.camel, fmt('camelHint', { a: CAMEL_PRICE, b: CAMEL_SELL }), String(r.camels),
      button('camel', '−', { a: 0, off: r.camels <= 1 || loads(r) > capacity(r) - 4, cls: 'step', aria: `${s.sell}: ${s.camel}` })
      + button('camel', '+', { a: 1, off: r.gold < CAMEL_PRICE || r.camels >= MAX_CAMELS, cls: 'step plus', aria: `${s.buy}: ${s.camel}` }));
    html += item(ICON.guard, s.guards, fmt('guardHint', { a: GUARD_PRICE, b: GUARD_WAGE }), String(r.guard),
      button('guard', '−', { a: 0, off: !r.guard, cls: 'step', aria: `${s.sell}: ${s.guards}` })
      + button('guard', '+', { a: 1, off: r.gold < GUARD_PRICE || r.guard >= MAX_GUARDS, cls: 'step plus', aria: `${s.buy}: ${s.guards}` }));
    html += '</ul>';
    html += r.rested ? `<p class="small">${s.rested}</p>` : button('rest', `<b>${s.rest}</b><span>${fmt('restHint', { n: REST_PRICE })}</span>`, { cls: 'choice', off: r.gold < REST_PRICE || r.morale >= 100 || r.days >= SEASON_DAYS });
    const person = (c: number, extra: string): string => `<div class="person"><i class="portrait">${COMPANION_ICONS[c]}</i><div class="what"><b>${COMPANION_TEXT[model.lang][c]![0]}</b><span>${COMPANION_TEXT[model.lang][c]![1]}</span></div>${extra}</div>`;
    const who = forHire(r);
    if (who >= 0) html += `<h3>${s.forHire}</h3>${person(who, '')}${button('hire', fmt('hire', { n: COMPANION_PRICE[who]! }), { cls: 'wide', off: r.gold < COMPANION_PRICE[who]! })}`;
    html += `<h3>${s.company}</h3>${r.companions.length ? r.companions.map((c) => person(c, '')).join('') : `<p class="small">${s.noCompany}</p>`}`;
    if (r.companions.length >= MAX_COMPANIONS) html += `<p class="small">${s.full}</p>`;
    return html;
  }

  function notes(r: Run): string {
    const col = TOWNS[r.town]!.col;
    const rumours = r.rumours.filter((m) => TOWNS[m.town]!.col >= col).reverse()
      .map((m) => `<li><q>${fmt('rumour', { town: town(m.town), good: GOOD_LOWER[model.lang][m.good]! }).replace(/^“|”$/g, '')}</q><span>${fmt('heard', { town: town(m.heard) })}</span></li>`).join('');
    const ahead = TOWNS.map((_, i) => i).filter((i) => TOWNS[i]!.col > col && TOWNS[i]!.col <= col + 3);
    return `<h3>${s.rumours}</h3>${rumours ? `<ul class="rumours">${rumours}</ul>` : `<p class="small">${s.noRumours}</p>`}`
      + `<h3>${s.known}</h3><ul class="known">${ahead.map((i) => `<li><b>${town(i)}</b>${trade(i)}</li>`).join('')}</ul>`
      + `<h3>${s.map}</h3>${mapSvg(model.lang, r.path, roads(r).map((x) => x.to))}`;
  }

  /** What a market is known for, as two little rows of emblems. */
  function trade(i: number): string {
    const row = (label: string, list: readonly number[]): string =>
      `<span class="trade"><small>${label}</small>${list.map((g) => `<i class="icon" title="${good(g)}">${GOOD_ICONS[g]}<span class="sr">${good(g)}</span></i>`).join('')}</span>`;
    return `<span class="trades">${row(s.makes, TOWNS[i]!.makes)}${row(s.wants, TOWNS[i]!.craves)}</span>`;
  }

  function roadCards(r: Run): string {
    const cards = roads(r).map((road, i) => {
      const need = foodNeed(r, road), short = need - r.food, price = supplyPrice(r);
      // The button stocks for the worst the road can do.
      const want = need + road.thirstRisk;
      const buy = Math.min(want - r.food, Math.floor(r.gold / price), MAX_SUPPLIES - r.food);
      const holds = r.cargo.map((n, g) => (n && TOWNS[road.to]!.craves.includes(g) ? good(g) : '')).filter(Boolean);
      return `<li class="road"><header>${ICON[road.kind]}<div class="what"><b>${town(road.to)}</b><span>${s[road.kind]} · ${fmt('days', { n: roadDays(r, road) })} · ${fmt('needs', { n: need })}</span></div></header>`
        + (road.snow ? `<p class="warnline">${ICON.snow} ${s.snow}</p>` : '')
        + (road.thirstRisk ? `<p class="risk">${fmt('heat', { n: road.thirstRisk })}</p>` : '')
        + (road.delayRisk ? `<p class="risk">${fmt('delay', { n: road.delayRisk })}</p>` : '')
        + trade(road.to)
        + (holds.length ? `<p class="small">★ ${s.wants}: ${holds.join(', ')}</p>` : '')
        + (short > 0 ? `<p class="warnline">! ${fmt('lacking', { n: short })}</p>` : '')
        + (buy > 0 ? button('supply', fmt('topUp', { n: buy, m: buy * price }), { a: buy, cls: 'wide' }) : '')
        + button('depart', short > 0 ? s.goHungry : s.go, { a: i, cls: short > 0 ? 'wide' : 'wide go', aria: `${short > 0 ? s.goHungry : s.go}: ${town(road.to)}` }) + '</li>';
    }).join('');
    return `<h2>${s.whichRoad}</h2><p class="small">${fmt('lodging', { n: lodging(r) })}</p>${tip(r)}<ul class="roads">${cards}</ul>${mapSvg(model.lang, r.path, roads(r).map((x) => x.to))}`;
  }

  function townHtml(r: Run): string {
    if (model.tab === 'roads') return `<div class="scroll">${roadCards(r)}</div><footer>${button('tab', s.toMarket, { a: 0, cls: 'big alt' })}</footer>`;
    const tabs = (['market', 'caravan', 'notes'] as const).map((id, i) =>
      button('tab', id === 'market' ? s.market : id === 'caravan' ? s.caravanTab : s.notebook, { a: i, cls: model.tab === id ? 'tab on' : 'tab', aria: undefined })).join('');
    const body = model.tab === 'market' ? market(r) : model.tab === 'caravan' ? caravanTab(r) : notes(r);
    const intro = r.town === CHANGAN ? `<p class="tip">${s.finale}</p>` : model.tab === 'market' ? tip(r) : '';
    const go = r.town === CHANGAN ? button('finish', s.finish, { cls: 'big' }) : button('tab', `${s.setOut} ➝`, { a: 3, cls: 'big' });
    return `<nav class="tabs">${tabs}</nav><div class="scroll">${intro}${body}</div><footer>${go}</footer>`;
  }

  function eventHtml(r: Run): string {
    const h = EVENTS[r.queue[0]!]!;
    const [title, body, options] = STORY[h.id]![model.lang];
    const choices = h.choices.map((c, i) => {
      const open = canChoose(r, c);
      const cost: string[] = [];
      if (c.cost?.gold) cost.push(`${ICON.gold}${fmt('silverN', { n: c.cost.gold })}`);
      if (c.cost?.food) cost.push(`${ICON.food}${fmt('sacks', { n: c.cost.food })}`);
      if (c.cost?.good) cost.push(`${GOOD_ICONS[c.cost.good[0]]}${fmt('goodN', { n: c.cost.good[1], good: GOOD_LOWER[model.lang][c.cost.good[0]]! })}`);
      if (c.p !== undefined) {
        const p = odds(r, c);
        const [word, pips] = p >= .7 ? [s.likely, 3] : p >= .45 ? [s.even, 2] : [s.risky, 1];
        cost.push(`<span class="odds" data-pips="${pips}">${'●'.repeat(pips as number)}${'○'.repeat(3 - (pips as number))} ${word}</span>`);
      }
      if (!open) cost.push(`<span class="no">${c.guarded && !r.guard ? s.needGuard : lacksRoom(r, c) ? s.noRoom : s.cannot}</span>`);
      return button('choose', `<i class="num">${i + 1}</i><b>${options[i]![0]}</b>${cost.length ? `<span class="cost">${cost.join(' ')}</span>` : ''}`, { a: i, cls: 'choice', off: !open });
    }).join('');
    return `<div class="scroll story"><h2>${title}</h2><p>${body}</p>${tip(r)}<div class="choices">${choices}</div></div>`;
  }

  function outcomeHtml(r: Run): string {
    const o = r.outcome!;
    const [title, , options] = STORY[EVENTS[o.ev]!.id]![model.lang];
    const option = options[o.choice]!;
    return `<div class="scroll story"><h2>${title}</h2><p class="chosen">${option[0]}</p><p>${o.ok ? option[1] : option[2] ?? option[1]}</p>${chips(o.fx)}</div><footer>${button('next', s.continue, { cls: 'big' })}</footer>`;
  }

  function resultHtml(r: Run): string {
    const t = tally(r);
    const heading = r.end === 'arrived' ? s.arrived : r.end === 'season' ? s.season : r.end === 'thirst' ? s.thirst : r.end === 'camels' ? s.camelsEnd : s.moraleEnd;
    const rows: [string, string][] = [[s.sGold, String(t.gold)], [s.sGoods, String(t.goods)]];
    if (t.days) rows.push([s.sDays, `+${t.days}`]);
    if (t.tales) rows.push([s.sTales, `+${t.tales}`]);
    if (t.share < 1) rows.push([s.sShare, `${Math.round(t.share * 100)}%`]);
    const weight = (e: Run['log'][number]): number => Math.abs(e.fx.gold ?? 0) / 30 + Math.abs(e.fx.camels ?? 0) * 5 + (e.fx.tales ?? 0) * 4 + Math.abs(e.fx.morale ?? 0) / 4 + Math.abs(e.fx.days ?? 0);
    const moments = [...r.log].sort((a, b) => weight(b) - weight(a)).slice(0, 4).sort((a, b) => a.day - b.day).map((e) => {
      const [title, , options] = STORY[EVENTS[e.ev]!.id]![model.lang];
      const o = options[e.choice]!;
      return `<li><b>${fmt('dayN', { n: e.day })} · ${title}</b><span>${e.ok ? o[1] : o[2] ?? o[1]}</span></li>`;
    }).join('');
    const res = model.result;
    return `<div class="scroll result"><h2>${heading}</h2>`
      + (r.end === 'arrived' ? '' : `<p>${fmt('inTown', { town: town(r.town), n: r.days })}</p>`)
      + `<div class="total"><span>${s.score}</span><b>${r.score}</b></div>`
      + (res.record ? `<p class="record">✦ ${s.record} ✦</p>` : '') + (res.practice ? `<p class="small">${s.practiceNote}</p>` : '')
      + `<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
      + `${mapSvg(model.lang, r.path)}<p class="small">${fmt('towns', { n: reached(r) })} · ${fmt('daysN', { n: r.days })}</p>`
      + `<p class="bargain">${r.best ? fmt('bestTrade', { n: r.best.loads, good: GOOD_LOWER[model.lang][r.best.good]!, town: town(r.best.town), p: r.best.profit }) : s.noTrade}</p>`
      + `<h3>${s.moments}</h3>${moments ? `<ul class="moments">${moments}</ul>` : `<p class="small">${s.quiet}</p>`}</div>`
      + `<footer>${res.canSubmit ? button('submit', res.submitted ? s.submitted : s.submit, { cls: 'big', off: res.submitted }) : ''}<div class="row">${button('play', s.again, { cls: 'big alt' })}${button('menu', s.menu, { cls: 'big alt' })}</div></footer>`;
  }

  function veilHtml(): string {
    if (model.how) return `<div class="card"><h2>${s.how}</h2><ol><li>${s.how1}</li><li>${s.how2}</li><li>${s.how3}</li></ol><p class="small keys">${s.keys}</p>${button('how', s.back, { cls: 'big' })}</div>`;
    if (model.screen === 'paused') return `<div class="card"><h2>${s.paused}</h2><p class="small">${s.saved}</p>${button('resume', s.resume, { cls: 'big' })}`
      + `<div class="row">${button('mute', model.muted ? s.soundOff : s.soundOn)}${button('motion', model.reducedMotion ? s.motionOff : s.motionOn)}</div>`
      + `<div class="row">${button('how', s.how)}${button('lang', s.langSwitch)}</div>${button('menu', s.menu, { cls: 'big alt' })}</div>`;
    return '';
  }

  return {
    render(next) {
      model = next;
      s = UI[model.lang];
      document.documentElement.lang = model.lang;
      document.title = s.title;
      root.dataset.screen = model.screen;
      const r = model.run;
      const view = model.screen === 'menu' ? 'menu' : model.screen === 'result' ? 'result' : !r ? 'none' : model.travelling !== null ? 'travel' : r.phase === 'town' ? model.tab : r.phase;
      root.dataset.view = view;
      const focused = document.activeElement instanceof HTMLElement && root.contains(document.activeElement) ? document.activeElement.dataset.key : undefined;
      const here = `${view}:${r?.town}:${r?.queue[0]}`;
      // A hold belongs to the page it began on.
      if (here !== place) release();
      const scrolled = here === place ? panel.querySelector('.scroll, .menu')?.scrollTop ?? 0 : 0;
      hud.innerHTML = r && model.screen !== 'menu' ? hudHtml(r) : '';
      caption.innerHTML = r && (view === 'market' || view === 'caravan' || view === 'notes' || view === 'roads')
        ? `<b>${town(r.town)}</b><span>${TOWN_LINES[model.lang][r.town]}</span>` : '';
      panel.innerHTML = view === 'menu' ? menuHtml()
        : view === 'result' && r ? resultHtml(r)
        : view === 'travel' && r ? `<div class="scroll story travel"><h2>${fmt('onRoad', { town: town(model.travelling!) })}</h2><p>${fmt('dayN', { n: r.days })}</p>${mapSvg(model.lang, r.path, [model.travelling!])}</div><footer>${button('hurry', s.hurry, { cls: 'big alt' })}</footer>`
        : view === 'event' && r ? eventHtml(r)
        : view === 'outcome' && r ? outcomeHtml(r)
        : r && r.phase === 'town' ? townHtml(r)
        : model.screen === 'unsupported' || model.screen === 'crashed' ? `<div class="menu"><h1>${s.title}</h1><p>${s[model.screen]}</p></div>` : '';
      const overlay = veilHtml();
      veil!.hidden = !overlay;
      veil!.innerHTML = overlay;
      board!.toggleAttribute('inert', !!overlay);
      const scroller = panel.querySelector<HTMLElement>('.scroll, .menu');
      if (scroller) scroller.scrollTop = scrolled;
      if (here !== place) {
        const spoken = panel.querySelector('h2')?.textContent ?? '';
        live!.textContent = spoken;
      }
      place = here;
      // Keep the keyboard where it was; a fresh page starts at its first choice.
      if (focused) {
        const again = root.querySelector<HTMLButtonElement>(`${overlay ? '.veil ' : ''}[data-key="${focused}"]:not(:disabled)`);
        (again ?? (overlay ? veil! : panel).querySelector<HTMLButtonElement>('button:not(:disabled)'))?.focus({ preventScroll: true });
      }
    },
    painting() {
      const r = slot.getBoundingClientRect();
      return { x: Math.round(r.left), y: Math.round(r.top), w: Math.max(40, Math.round(r.width)), h: Math.max(40, Math.round(r.height)) };
    },
    destroy() { release(); lifetime.abort(); root.innerHTML = ''; },
  };
}
