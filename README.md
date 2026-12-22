# The Tide Vault

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/arayautis/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/arayautis/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A one-room escape game: you are locked in the tide-keeper's moonlit vault,
and its door carries three locks — a symbol dial on a chest, a dead keypad
bolt, and a brass keyhole. The clues are hidden in plain sight: a star
chart whose constellations are a code, three gilded book titles that name
the dial's order, and a clock whose heart can wake the door's numbers.

Click objects to examine them, take what you find into your inventory
(keys 1–4 select an item), turn the dial rings, type the keypad code, and
ask for a hint (H) only once the room has stalled. Esc closes a close-up,
R restarts. Everything is drawn and sounded in code — no assets, no network.

## Run it

Serve the `game/` folder with any static HTTP server and open it in a
desktop browser, for example:

```sh
npx serve game
```

or simply open `game/index.html` in Chrome. To hand the entry in
(copy `game/` + `screenshots/` out and write `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.
