# Gobble Dash — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/xarfhltemberang/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/xarfhltemberang/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A make.fun `turkey-run-game-01` bounty entry: a complete, original turkey
escape game that runs offline in a desktop browser from its own static files
— no library, no network request, vanilla JS + canvas, all art drawn in code
and all sound synthesized live with WebAudio.

## The game

Thanksgiving is coming, and the farmer wants you for dinner. You are the
turkey. Outrun the farmer 1000 metres to the forest, through three stages
that get faster and meaner:

1. **The Farmyard** — jump fences and grinning pumpkins, grab corn.
2. **The Barn** — carving knives drop from the sky and stick in the dirt;
   hay bales are your hiding spots.
3. **The Kitchen** — the glowing oven is hot, the knives fall faster, and
   the farmer is right behind you.

Reach the forest gate and you are free. Get caught — three hits, or the
farmer closing the gap to zero — and dinner is served.

## How to play

| Control | Action |
| --- | --- |
| Space / ↑ / W, or click the game | Jump |
| ↓ / S (hold) | Duck — and hide behind a hay bale when the farmer is close |
| P | Pause |
| M | Mute |
| R / Enter (on the end screen) | Run again |
| Click START / TRY AGAIN | Mouse play |

The HUD shows your score, the distance to the forest with the current
stage, three lives, and a farmer-proximity bar — green while he is far
behind, red when he is about to grab you. Corn is worth 10 points and
pushes the farmer back a little; a golden feather is worth 50; hiding in
the hay pushes him back a lot. Clearing a stage is worth 100, escaping
is worth 500.

## Depth and tuning

- The farmer is a real chaser: he gains on you every second, faster after
  every hit, and only corn, feathers and hiding push him back.
- Jump distance is fixed by physics, so every obstacle is a timing call:
  fences and pumpkins are short hops, the wide oven needs a full jump.
- Falling knives telegraph with a red warning shadow and a thunk before
  they stick — jump the blade, not the shadow.
- Synthesized sound throughout: gobbles, a jump whoosh, corn chirps, the
  knife thunk, a caught sting, a win fanfare, and an original autumn folk
  loop while you run.

## Files

- `game/index.html` — the page; `game/style.css` — page chrome.
- `game/src/main.js` — boot, game loop, screens, HUD.
- `game/src/world.js` — rules: stages, spawning, collisions, the farmer.
- `game/src/art.js` — all procedural drawing (turkey, farmer, oven, knife,
  farmyard, barn, kitchen, forest gate).
- `game/src/audio.js` — synthesized sound effects and music (WebAudio).
- `game/src/input.js` — keyboard + mouse.
- `game/src/config.js` — tuning constants; `game/src/rng.js` — seeded RNG.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=…`).
- `main.ts` — the hand-in program (copies `game/` + `screenshots/` to
  `/output`, writes `dossier.json`); `vendor/makefun-game.ts` — the kit
  library, unchanged.

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` from any static server. No build step, no
network requests.

## License

MIT — see `LICENSE`.
