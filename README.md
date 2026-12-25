# aurelia-vale-lantern-road

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/LilFannn/aurelia-vale-lantern-road/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/LilFannn/aurelia-vale-lantern-road/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Aurelia Vale — The Lantern Road**, a complete open world game built for make.fun's [Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000) bounty.

One valley, one long evening: relight five beacon landmarks scattered across a 3600×2600 world — windmill, spire, castle, lighthouse and observatory — following the gold Lantern Road on foot or by sail-wagon.

- **A real open world** — nine biomes, a road network with a river bridge, a coastline, forests, fields and a village; nine named landmarks pull you across the map.
- **A quest chain** — five beacons to relight in order, a gold route line, a minimap and a full-screen world map that matches the terrain.
- **On foot or by vehicle** — walk, sprint and sword-fight slimes, then climb into the sail-wagon and drive the coast road at speed.
- **People and secrets** — five NPCs with dialogue, twelve star shards to find, coins, hearts, title / pause / victory screens.
- **All original** — hand-drawn Canvas 2D art, synthesised WebAudio, no libraries, no assets, no network, no build step.

Controls: WASD / arrows move · Shift sprint · Space / click sword · E talk / board wagon · M map · P pause.

## Run it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game
# then open http://localhost:8000
```

Hand-in check (Node 22.18+):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game staged via `?shot=cover|map|quest|vehicle`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
