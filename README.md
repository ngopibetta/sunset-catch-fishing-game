# Sunset Catch

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ngopibetta/sunset-catch-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ngopibetta/sunset-catch-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A complete, original fishing game built for the make.fun "Make the best fishing game" bounty.
One dock, one rod, one golden hour: cast with timing and power, watch the bobber for the bite,
then fight the fish in a hold-and-release tension minigame. Sell your haul, upgrade your gear
at the dock shop, and see what the day was worth before the sun goes down.

## Play

- Open `game/index.html` in a desktop browser — it plays fully offline, no network requests,
  no external assets. All art is drawn with Canvas and all sound is synthesized with WebAudio.
- Or serve it locally with Node 22+: `node main.ts --serve` then visit http://127.0.0.1:8137/
- `node main.ts --check` verifies the deliverable files.
- `node main.ts` is the bounty hand-in: it copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` there.

## Controls

| Input | Action |
|---|---|
| Hold + release SPACE / mouse | Charge cast power, release to cast |
| ← → or A/D, mouse move | Move the cast zone |
| SPACE / click on the "!" | Hook the fish when it bites |
| Hold / release SPACE / mouse | Reel in / ease line tension |
| B | Open/close the Dock Shop (buy with 1/2/3 or click) |
| P | Pause |
| M | Mute |
| R | Restart the day |

## The game

- 3-minute fishing day with a moving sun; the day ends at sunset with a final tally.
- 6 species — Sardine, Mackerel, Red Snapper, Sea Bass, Yellowfin Tuna, and the rare
  Golden Koi — each with its own weight range, value, and fighting strength.
- Tension minigame: keep the needle out of the red, don't let the line go slack,
  and watch for sudden surges from bigger fish.
- Catch log panel tracks every fish, the best catch, and the day's total worth.
- Dock Shop: better bait (rarer fish), rod (faster reeling), and line (wider safe zone).

## Layout

- `game/index.html` — the whole game (HTML/CSS/JS, no dependencies)
- `main.ts` — Node 22 hand-in (copies `game/` + `screenshots/`, writes `dossier.json`),
  plus `--serve` local server and `--check` deliverable check
- `vendor/makefun-game.ts` — the make.fun kit library, copied unchanged
- `screenshots/` — real renders of the game (cast, bite, reel fight, catch + shop)
- `LICENSE` — MIT

Demo states used for screenshots are built into the game itself (`#demo=aim|wait|reel|caught|shop`
in the URL hash) and render the real game code in those states.
