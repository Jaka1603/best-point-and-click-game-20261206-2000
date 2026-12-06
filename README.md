# Marlo's Clockwork Tea Shop

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Jaka1603/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Jaka1603/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click game. Pip, the tea server, works
a shift in Marlo's clockwork tea shop: three customers, three stories,
one tea each — brewed from what they tell you, never from guessing.
Marlo remembers every mistake you make.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with
any static server). No network, no build step.

- **Click a hotspot** — Pip walks there and uses it, in one click.
- **Hover** — the cursor answers with a verb: Look, Talk, Take, Use, Go.
- **Talk to each customer** — their story hints the tea and the
  sweetener they need.
- **Brew in the pantry** — unlock the tea chest with the Brass Key,
  pick a tea, pick a sweetener from the spice rack, brew at the kettle.
- **Serve the cup** — click the customer while carrying it.
- **Wrong tea?** Marlo writes it down. Three mistakes and the shop
  closes early.
- **Three clock cogs** — wind the giant clock in the order the
  customers came, and hear twelve chimes.

## What's inside

- 2 rooms, 9 hotspots, 3 customers, 25 remembered dialogue lines, 2 endings
- A named mechanic: **MARLO REMEMBERS** — the NPC memory ribbon
- Painted backgrounds in one warm storybook oil-paint direction,
  code-drawn puppet characters with thick outlines
- Synthesized WebAudio sounds, no audio files
- Deterministic screenshot staging: `?shot=1..4`

## Layout

- `game/` — the playable game (static files only)
- `game/js/` — one job per file: scenes, characters, dialogue,
  inventory, puzzles, cursor, HUD, art, shots, audio, boot
- `screenshots/` — four renders of the game's own code
- `main.ts` — copies the game and screenshots to `/output` and
  writes `dossier.json` via `vendor/makefun-game.ts`

## License

MIT — see `LICENSE`.
