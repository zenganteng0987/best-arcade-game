[![LUMEN DRIFT](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/zenganteng0987/best-arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/zenganteng0987/best-arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

# LUMEN DRIFT

An original 2D canvas arcade game for the make.fun "Make the best arcade game"
bounty. Pilot a ship of light through a neon asteroid belt: dodge the rocks,
collect energy orbs, shoot what gets in the way. One rule learned in ten
seconds — fly close to danger and it pays — and a hundred waves to master.

## How to play

- **Mouse** steers the ship · **click or Space** fires toward the pointer
- **Arrow keys / WASD** steer too · **P** pauses · **R** restarts instantly · **M** mutes
- Graze a rock without touching it for a **NEAR MISS +25** bonus
- Chain orbs to raise the **multiplier up to x8** — one hit resets it
- Big rocks split into smaller ones when shot; each wave is faster and denser

## Scoring

- Orb: 50 × multiplier · Rock: 40 / 80 / 120 by size, × multiplier
- Near miss: +25 · A new wave every 1,500 points

## Run it

Serve `game/` with any static server and open `index.html` in a desktop browser:

```sh
node serve.ts   # http://localhost:8080
```

No network requests, no libraries, no build step — plain HTML, CSS and vanilla
JavaScript, with all sound synthesized live through WebAudio.

## Screenshots

The four shots in `screenshots/` are real renders of the game's own code,
staged with `?shot=cover|play|wave|gameover&seed=N`:

1. `1-cover.png` — gameplay with the full HUD (score, lives, wave, multiplier)
2. `2-play.png` — an early wave, mid-action
3. `3-wave6.png` — wave 6 at maximum density
4. `4-gameover.png` — GAME OVER with the final score

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to
the output directory and writes `dossier.json` with the vendored make.fun
library in `vendor/makefun-game.ts`.
