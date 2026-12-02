# best-gardening-game-20261201-2200-v1

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/lively-lynx-26/best-gardening-game-20261201-2200-v1/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/lively-lynx-26/best-gardening-game-20261201-2200-v1/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sungrove — an original four-season gardening game. You are Mira the gardener, with 28 days, 20 beds and a watering can. Plant seeds, water the beds, pull the weeds, harvest when ripe, fill market orders, and chase 1,200 coins before the Harvest Festival on Day 28.

## Run it

```sh
python3 -m http.server 8000 --directory game
```

Open http://localhost:8000 in a desktop browser. Click a seed packet, click an empty bed to plant, click a planted bed to water it, click a ripe crop to harvest it. Space (or the END DAY button) ends the day.

---

<sub>Entered on [make.fun](https://make.fun/?ref=efj00y0p&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

## Play

Serve `game/` with any static server and open `game/index.html` in desktop Chrome:

- Plant: keys 1-6 pick a seed, or click a seed packet; click an empty bed.
- Water: key W (or the WATER CAN button), then click a planted bed. A watered bed grows overnight; a dry bed stalls. Rain waters every bed free.
- Harvest: click a RIPE crop. It sells at once; the season's star crop pays double.
- Weeds: a weedy bed stops growing until you click it to pull the weed.
- Market orders: click a ready order card to deliver crops from the basket for bonus coins.
- Seasons: Spring, Summer, Autumn, Winter, 7 days each. Every crop has a home season; out of season it needs one extra watered day.
- Day cycle: Space ends the day and shows a night summary (what grew, what stalled, tomorrow's weather). Day 28 ends at the Harvest Festival with a grade.
- Pause: P. Mute: M. Restart after the festival: R.

## HUD (what the screenshots show)

- Coins + goal progress, huge, top centre. Day and season, big, top right.
- A 28-day season calendar strip under the top bar: today outlined, rain/sun for the next three days.
- Seed packets (left) with counts and prices; harvest basket (right) with crop counts; market orders (right) with rewards.
- The gardener, Mira, at the foot of the beds with the watering can in hand — droplets arc to the bed being watered.
- Beds show crops at four growth stages (seed, sprout, growing, ripe) with moisture drops and weed warnings.

## Files

- `game/src/config.js` — tuning, crops, seasons, layout, palette
- `game/src/random.js` — seeded RNG for forecasts, weeds and orders
- `game/src/audio.js` — WebAudio-synthesised sounds, no audio files
- `game/src/world.js` — simulation: beds, water, seasons, weather, orders, day cycle
- `game/src/render.js` — canvas drawing, HUD, calendar, panels, gardener, overlays
- `game/src/input.js` — keyboard, mouse and every hit-box on screen
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|late|end|title`)
- `game/src/main.js` — boot and the fixed-step loop
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the kit's `buildDossier`
- `vendor/makefun-game.ts` — the kit's library, unchanged

Screenshots are real renders of the game's own code, staged with `?shot=` scenes in `shots.json`. License: MIT.
