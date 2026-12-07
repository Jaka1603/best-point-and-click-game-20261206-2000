# Marlo's Clockwork Tea Shop

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Jaka1603/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Jaka1603/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click game. Pip, the tea server, works
a shift in Marlo's clockwork tea shop: four customers, four stories,
one tea each — brewed from what they tell you, never from guessing.
Marlo remembers every mistake you make — and every serve you get
right, in green ink.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with
any static server). No network, no build step.

- **Click a hotspot** — Pip walks there and uses it, in one click.
  Hotspots carry a small glowing diamond marker, never a frame.
- **Hover** — the cursor answers with a verb: Look, Talk, Take, Use, Go.
- **Talk to each customer** — their story hints the tea and the
  sweetener they need. Talk again for a deeper beat of the story
  and the hint told once more.
- **Explore the pantry** — unlock the tea chest with the Brass Key
  for chamomile and black tea; pick mint from the herb pot; find
  the sugar tin hidden behind the flour sack; take lemon peel
  from the fruit basket; honey waits on the spice rack.
- **Brew at the kettle, serve the cup** — click the customer while
  carrying it.
- **Wrong tea?** Marlo writes it down. Three mistakes and the shop
  closes early — the closing screen reads his book back to you:
  all three mistakes, in full, before you may retry.
- **Four clock cogs** — each customer pays with a cog, and each cog
  has a problem: the Weaver's is rusty (polish it with the linen
  cloth from the pantry shelf), the Beekeeper's is stuck in a jar
  of honey (fish it out with the Sugar Tongs). Fit the four cogs
  into the giant clock one by one, then turn its spoon hands in
  the order the customers came, and hear twelve chimes.

## What's inside

- 2 rooms, 14 hotspots, 4 customers, 49 dialogue lines, 2 endings
- A named mechanic: **MARLO REMEMBERS** — the NPC memory ribbon
  (red pips for mistakes, green ticks for serves he remembers kindly)
- Two real item combinations, a hidden-object sugar tin, and a
  four-step cog-fitting endgame before the clock-order puzzle
- Painted backgrounds in one warm storybook oil-paint direction,
  code-drawn puppet characters repainted with gradient shading,
  detailed faces and soft floor shadows in the same palette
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
