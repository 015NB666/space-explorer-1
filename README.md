# VOIDLIGHT — Deep Space Expedition

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/015NB666/space-explorer-1/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/015NB666/space-explorer-1/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A complete 2D space exploration game, built for make.fun's
"best-space-exploration-game-20261204-1200" bounty.

## How to play

Open `game/index.html` through any static server, for example:

```bash
python3 -m http.server 3000 --directory game
```

Then visit `http://localhost:3000`.

- **ARROWS / WASD** — thrust. Thrust burns fuel; drift is free.
- **SPACE** — scan. The scan ring reveals the nearest unscanned world.
- **R** — restart the expedition.
- Dock at a planet to refuel (+30) and log a discovery (+100 score).
- Fuel hits zero and the expedition is over — your final score is shown.

## What makes a route a decision

Fuel is finite and every burn costs. A far planet may be worth more, but
the trip there can strand you. Scan first, then commit: the scan tells you
what a world holds before you spend the fuel to reach it.

## Structure

One file, one job. Function names are verb + noun.

```
game/index.html   page shell
game/main.js      bootstrap()  loop()
game/ship.js      updateShip()  drawShip()  thrust()  drift()
game/fuel.js      burnFuel()  refuelAt()  canReach()
game/scan.js      startScan()  completeScan()  scanRadius()
game/log.js       logDiscovery()  renderLog()
game/map.js       drawSectors()  nearestSite()  siteValue()
game/hud.js       drawHud()  drawResourceFigure()
```

Planet layout is deterministic: a fixed-seed RNG (mulberry32, seed
20261205) places every star and world, so the same map loads every time.

## Screenshots

`screenshots/` holds four frames from a real browser session:
`a-cover.png` (ship, planets, fuel figure, discovery log in one frame),
`b-scan.png` (scan in progress), `c-arrive.png` (just docked),
`d-end.png` (fuel depleted, final score).

---

<sub>Entered on [make.fun](https://make.fun/?ref=j93ad3jx&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
