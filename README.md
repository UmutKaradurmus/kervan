# KERVAN (CARAVAN)

Lead a caravan along the Silk Road from Trabzon to Chang'an, painted like a page from a miniature album.

[Play it](https://www.umut-karadurmus.com/projects/kervan)

![A caravan resting before the blue domes of Samarkand](docs/screenshot.jpg)

## How it plays

- Seventeen towns in ten columns. Every town sells two goods cheaply and pays well for others; prices move as you trade and drift with the season.
- Travellers pass on rumours of markets further east. About four in five are true.
- Choose a road: the desert is quick and thirsty, the river valley slow and easy, the mountain pass may be snowed in. Heat and snow can cost more water and days than planned, and every town charges for lodging.
- Over fifty happenings on the way, each with stated costs and odds. Guards, companions (interpreter, falconer, healer, storyteller, scout) and spirits change the odds, and some people you help come back later.
- Reach Chang'an within 120 days. The score is your silver, goods and camels, plus a bonus for spare days and for stories. Without camels the caravan goes on foot while the food lasts. A caravan that breaks up keeps part of its wealth.
- Free journey (a new map every time) and the caravan of the day (one map for everyone, one scored attempt).

A journey takes about ten minutes. It is saved after every decision.

## Controls

| | |
|---|---|
| Touch / mouse | Everything is a button. Hold `+` or `−` to trade quickly. |
| `1`-`3` | Choose an answer or a road; in town `1`-`4` switch between bazaar, caravan, notebook and roads |
| Arrows, `Enter` | Move between buttons and confirm |
| `Esc` / `P` | Pause |
| `M` | Mute |

English and Turkish. Reduced motion follows the system setting and has its own switch.

## How it works

- `src/core` is a pure, deterministic simulation. A journey is a mode, a seed and a list of decisions; `replay()` recomputes the score on a server from those alone.
- `src/render` paints every town, road and encounter in code on Canvas 2D. Static pages are painted once into offscreen canvases and reused.
- `src/audio` synthesises oud, ney, frame drum and camel bells with Web Audio. The musical mode changes as the road goes east.
- `src/ui` is plain HTML and CSS; `src/app` connects the parts.
- No runtime dependencies, no downloaded assets, no network requests.

## Commands

```sh
npm ci
npm run dev                  # development server
npm run check                # types, unit tests, build, server verifier, size budget
npm run test:e2e -- --build  # browser tests in an installed Chrome
```

## Embedding

The build in `dist/` is static and can be framed by any page. The game talks to its parent with `postMessage`:

- from the game: `{source:'kervan', type:'ready'}`, `{source:'kervan', type:'gameover', score}` and, after the player presses "Save score", `{source:'kervan', type:'submit', rules, mode, day, seed, score, data}`;
- to the game: `{target:'kervan', type:'pause'|'resume'}`, `{target:'kervan', type:'mute', muted}` and `{target:'kervan', type:'host', leaderboard:true}` (only then is the save button shown).

`npm run build:verify` builds `dist-verify/kervan-verify.js`, which a server uses to check submitted runs. Never trust the submitted score.

## Licence

MIT

## Türkçe

KERVAN, Trabzon'dan Çang'an'a İpek Yolu'nda bir kervan yönettiğin, minyatür üslubunda çizilmiş bir ticaret ve yolculuk oyunu. Ucuza al, arandığı yerde sat; yolunu ve erzağını iyi hesapla; yoldaki olaylarda karar ver. 120 gün içinde Çang'an'a olabildiğince zengin varmaya çalış. Fare, dokunmatik ve klavyeyle oynanır; Türkçe ve İngilizce.
