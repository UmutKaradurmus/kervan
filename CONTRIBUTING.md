# Contributing

Issues and pull requests are welcome.

- Run `npm run check` and `npm run test:e2e -- --build` before opening a pull request.
- `src/core` must stay deterministic: no clock, no DOM, no `Math.random`, no engine-dependent maths. A test enforces this.
- Any change that can alter the outcome of a recorded journey (prices, events, rules, their order) must raise `RULES_VERSION` in `src/core/replay.ts`.
- A new happening needs an entry in `src/core/events.ts`, its words in both languages in `src/ui/story.ts`, and a picture it can use.
- Write Turkish and English as each would be said, not word for word.
- Keep people and places respectful: no stereotypes, no jokes about faith.
