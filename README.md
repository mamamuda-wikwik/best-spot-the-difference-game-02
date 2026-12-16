# Night Market Twins — Spot the Difference

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mamamuda-wikwik/best-spot-the-difference-game-02/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/mamamuda-wikwik/best-spot-the-difference-game-02/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set in an Indonesian *pasar malam* (night market).
Two near-identical hand-drawn scenes sit side by side — a row of sate carts, a
ferris-wheel fairground, and a harbor night market with boats and a
lighthouse. Somewhere between the twins, 8–9 details have quietly changed: a
lantern turned green, a price board crept up, the cat vanished. Find them all
before the lanterns burn down.

Every scene is painted procedurally with Canvas 2D at runtime — no images, no
fonts, no network. The whole game is static files under `game/` and plays
offline in any desktop browser.

## How to play

- **Click / tap** either picture where you spot a difference. A glowing ring
  marks the find on both twins.
- A wrong click costs **5 seconds** and shakes the frame — look before you tap.
- **Hint (H)** — 3 per level; a pulsing halo circles the neighbourhood of one
  remaining difference (costs 150 points).
- **Pause (P)**, **Restart (R)**, **1 / 2 / 3** jump between levels.
- Keyboard-only play: **arrow keys** move the crosshair, **Tab** switches
  panel, **Enter** guesses.
- Faster finds and longer streaks score more; finishing a level banks a time
  bonus. Clear all three markets for the grand total.

## Levels

1. **Gerobak Sate Row** — satay carts, peanut-sauce steam, string lanterns.
2. **Ferris Wheel Fairground** — cabins, ticket booth, balloon seller.
3. **Harbor Night Market** — fishing boats, a lighthouse, moonlit water.

## Run it locally

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server. Screenshot poses
for reviewers: `?shot=start|play|play2|end&seed=1`.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-game.ts`.

## Layout

- `game/index.html` — page shell and styling
- `game/src/art.js` — procedural night-market painting (sky, stalls, wheel…)
- `game/src/levels.js` — the three scenes and their planted differences
- `game/src/sound.js` — tiny WebAudio chimes, no audio files
- `game/src/game.js` — state machine, input, markers, HUD, scoring
- `main.ts` / `serve.ts` — hand-in program and local server
- `screenshots/` — renders of the game itself

## License

MIT — see `LICENSE`.
