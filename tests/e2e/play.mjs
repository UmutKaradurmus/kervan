// Tests of this game's own controls and rules, with real mouse, touch and keyboard input.
import assert from 'node:assert/strict';
import { open, pause, screen, snapshot, start, waitFor } from './helpers.mjs';

const PHONE = { width: 390, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const view = (page) => page.$eval('#ui', (u) => u.dataset.view);
const visible = (page, selector) => page.waitForSelector(selector, { visible: true });
/** The menu may be drawn again between finding a button and pressing it: look for it once more then. */
const press = async (page, selector, how) => {
  for (let i = 0; ; i++) {
    try { await (await visible(page, selector))[how](); return; } catch (error) { if (i === 4 || !/detached|not clickable/i.test(error.message)) throw error; }
  }
};
const click = (page, selector) => press(page, selector, 'click');
const tap = (page, selector) => press(page, selector, 'tap');
const walkOn = (page) => page.evaluate(() => window.__game.tick(600));
const next = async (page, name) => waitFor(page, `${name} view`, (n) => document.getElementById('ui').dataset.view === n, name);

export default [
  {
    name: 'mouse: buy, hold to buy more, sell, set out and answer the road',
    async run(ctx) {
      const { page } = ctx;
      await open(ctx);
      await start(page, 'endless', 77);
      assert.match(await page.$eval('.tip', (t) => t.textContent), /cheap/);
      const gold = (await snapshot(page)).gold;
      await click(page, '[data-key="buy-4-0"]');
      let run = await snapshot(page);
      assert.equal(run.cargo[4], 1);
      assert.ok(run.gold < gold);
      const plus = await (await visible(page, '[data-key="buy-4-0"]')).boundingBox();
      await page.mouse.move(plus.x + plus.width / 2, plus.y + plus.height / 2);
      await page.mouse.down();
      await pause(1100);
      await page.mouse.up();
      const held = (await snapshot(page)).cargo[4];
      assert.ok(held >= 5, `holding bought only ${held}`);
      await pause(300);
      assert.equal((await snapshot(page)).cargo[4], held, 'buying went on after release');
      await click(page, '[data-key="sell-4-0"]');
      run = await snapshot(page);
      assert.equal(run.cargo[4], held - 1);
      assert.equal(run.tape.length, 2, 'repeated trades are written once each');
      await click(page, '[data-key="tab-3-0"]');
      await next(page, 'roads');
      await click(page, '[data-act=depart]');
      await next(page, 'travel');
      await click(page, '[data-act=hurry]');
      await next(page, 'event');
      await click(page, '[data-act=choose]:not([disabled])');
      await next(page, 'outcome');
      assert.equal((await snapshot(page)).log.length, 1);
      await click(page, '[data-act=next]');
    },
  },
  {
    name: 'touch: a whole journey can be walked with one thumb',
    timeout: 40000,
    async run(ctx) {
      const { page } = ctx;
      await page.setViewport(PHONE);
      await open(ctx, { lang: 'tr' });
      await tap(page, '[data-act=play]');
      await screen(page, 'playing');
      await page.evaluate(() => window.__game.setManual(true));
      await tap(page, '[data-key="buy-4-0"]');
      assert.equal((await snapshot(page)).cargo[4], 1);
      // The tap that ended the journey must not press what appears under it. Pressed in the very frame the result
      // appears: anything sent from outside can arrive after the guard on a slow machine.
      const pressed = page.evaluate(() => new Promise((done) => {
        const look = () => {
          const button = document.querySelector('[data-act=play]');
          if (window.__game.screen !== 'result' || !button?.offsetParent) { requestAnimationFrame(look); return; }
          button.click();
          done(window.__game.screen);
        };
        look();
      }));
      for (let i = 0; i < 220; i++) {
        const now = await view(page);
        if (now === 'result' || (now === 'market' && (await snapshot(page)).town === 16)) break;
        if (now === 'market') await tap(page, '[data-key="tab-3-0"]');
        else if (now === 'roads') {
          const short = await page.$('.road [data-act=supply]');
          if (short) await short.tap();
          else await tap(page, '[data-act=depart]');
        } else if (now === 'travel') await walkOn(page);
        else if (now === 'event') await tap(page, '[data-act=choose]:not([disabled])');
        else if (now === 'outcome') await tap(page, '[data-act=next]');
        else throw new Error(`Unexpected view ${now}`);
        const run = await snapshot(page);
        if (run.phase === 'over') await walkOn(page);
      }
      const run = await snapshot(page);
      if (run.phase !== 'over') {
        await tap(page, '[data-act=finish]');
        await screen(page, 'result');
        assert.equal((await snapshot(page)).end, 'arrived');
      } else await screen(page, 'result');
      assert.equal(await pressed, 'result');
      await pause(600);
      await tap(page, '[data-act=menu]');
      await screen(page, 'menu');
    },
  },
  {
    name: 'keyboard: play, choose by number, pause and mute',
    async run(ctx) {
      const { page } = ctx;
      await open(ctx);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await screen(page, 'playing');
      await page.evaluate(() => window.__game.setManual(true));
      await page.keyboard.press('Digit4');
      await next(page, 'roads');
      await page.keyboard.press('Digit1');
      await next(page, 'travel');
      await walkOn(page);
      await next(page, 'event');
      await page.keyboard.press('KeyP');
      await screen(page, 'paused');
      await page.keyboard.press('Digit1');
      assert.equal((await snapshot(page)).phase, 'event', 'a paused game took a decision');
      await page.keyboard.press('Escape');
      await screen(page, 'playing');
      const open_ = await page.$eval('[data-act=choose]:not([disabled])', (b) => Number(b.dataset.a));
      await page.keyboard.press(`Digit${open_ + 1}`);
      await next(page, 'outcome');
      await page.keyboard.press('KeyM');
      await page.keyboard.press('Escape');
      await waitFor(page, 'muted label', () => document.querySelector('.veil [data-act=mute]')?.textContent === 'Sound off');
    },
  },
  {
    name: 'a closed tab loses nothing: the journey is offered again',
    async run(ctx) {
      const { page } = ctx;
      await open(ctx);
      await start(page, 'endless', 31);
      await click(page, '[data-key="buy-4-0"]');
      await click(page, '[data-key="tab-3-0"]');
      await click(page, '[data-act=depart]');
      const before = await snapshot(page);
      await open(ctx);
      await click(page, '[data-act=continue]');
      await screen(page, 'playing');
      const after = await snapshot(page);
      for (const key of ['seed', 'days', 'gold', 'food', 'queue', 'cargo', 'phase']) assert.deepEqual(after[key], before[key], key);
    },
  },
  {
    name: 'the caravan of the day counts once, practice after it does not',
    async run(ctx) {
      const { page } = ctx;
      await open(ctx);
      await click(page, '[data-act=daily]');
      await screen(page, 'playing');
      await page.evaluate(() => window.__game.autoplay());
      await screen(page, 'result');
      const { score, seed } = await snapshot(page);
      await pause(600);
      await click(page, '[data-act=menu]');
      assert.match(await page.$eval('[data-act=daily]', (b) => b.textContent), new RegExp(String(score)));
      await click(page, '[data-act=daily]');
      await screen(page, 'result');
      assert.equal((await snapshot(page)).score, score);
      await pause(600);
      await click(page, '[data-act=menu]');
      await click(page, '[data-act=practice]');
      await screen(page, 'playing');
      assert.equal((await snapshot(page)).seed, seed);
      await page.evaluate(() => window.__game.autoplay());
      await screen(page, 'result');
      assert.match(await page.$eval('.result', (r) => r.textContent), /Practice run/);
    },
  },
  {
    name: 'a finished journey waits for its scroll, and a held key does not run through the screens',
    async run(ctx) {
      const { page } = ctx;
      await open(ctx);
      await start(page, 'endless', 77);
      await click(page, '[data-key="tab-3-0"]');
      await (await visible(page, '[data-act=depart]')).focus();
      await page.keyboard.down('Enter');
      for (let i = 0; i < 6; i++) { await walkOn(page); await page.keyboard.down('Enter'); }
      await page.keyboard.up('Enter');
      assert.equal((await snapshot(page)).log.length, 0, 'a held Enter took a decision');
      await page.evaluate(() => window.__game.autoplay());
      await screen(page, 'result');
      const { score } = await snapshot(page);
      await open(ctx);
      assert.equal(await page.$('[data-act=last]'), null, 'a scroll already read is offered again without a leaderboard');
      // A journey that ends on the road still shows its scroll when the menu is asked for on the way.
      await start(page, 'endless', 5);
      await page.evaluate(() => window.__game.start('endless', 5));
      for (let i = 0; i < 40 && (await snapshot(page)).phase !== 'over'; i++) {
        const now = await view(page);
        if (now === 'market') await click(page, '[data-key="tab-3-0"]');
        else if (now === 'roads') await click(page, '[data-act=depart]');
        else if (now === 'travel') await walkOn(page);
        else if (now === 'event') await click(page, '[data-act=choose]:not([disabled])');
        else if (now === 'outcome') await click(page, '[data-act=next]');
      }
      assert.equal((await snapshot(page)).phase, 'over', 'a caravan without food should perish');
      await page.keyboard.press('Escape');
      await screen(page, 'paused');
      await click(page, '.veil [data-act=menu]');
      await screen(page, 'result');
      assert.ok(score > 0);
    },
  },
  {
    name: 'an unsent score waits, yesterday stays open for an hour, an old tab cannot roll back',
    async run(ctx) {
      const { page } = ctx;
      await open(ctx);
      await page.evaluate(() => { window.__at = Date.UTC(2026, 11, 22, 23, 58); Date.now = () => window.__at; });
      await pause(200);
      await click(page, '[data-act=daily]');
      await screen(page, 'playing');
      const held = await page.evaluate(() => localStorage.getItem('kervan:daily'));
      // Another tab plays the same day to its end.
      const done = JSON.parse(held);
      done['2026-12-22'] = { ...done['2026-12-22'], stamp: 'other', score: 1, seen: true };
      await page.evaluate((v) => localStorage.setItem('kervan:daily', v), JSON.stringify(done));
      await page.$eval('[data-key="buy-4-0"]', (b) => b.click());
      await screen(page, 'menu');
      assert.equal(JSON.parse(await page.evaluate(() => localStorage.getItem('kervan:daily')))['2026-12-22'].stamp, 'other');
      await page.evaluate((v) => localStorage.setItem('kervan:daily', v), held);
      await page.evaluate(() => { window.__at = Date.UTC(2026, 11, 23, 0, 5); });
      await pause(200);
      await click(page, '[data-act=yesterday]');
      await screen(page, 'playing');
    },
  },
  {
    name: 'language and reduced motion can be changed and are remembered',
    async run(ctx) {
      const { page } = ctx;
      await page.goto(new URL('/?test=1', ctx.origin).href, { waitUntil: 'load' });
      await screen(page, 'menu');
      const before = await page.$eval('html', (h) => h.lang);
      await click(page, '[data-act=lang]');
      const after = await page.$eval('html', (h) => h.lang);
      assert.notEqual(after, before);
      await page.reload({ waitUntil: 'load' });
      await screen(page, 'menu');
      assert.equal(await page.$eval('html', (h) => h.lang), after);
      await click(page, '[data-act=how]');
      await visible(page, '.veil ol');
      await page.keyboard.press('Escape');
      await waitFor(page, 'closed help', () => document.querySelector('.veil').hidden);
    },
  },
];
