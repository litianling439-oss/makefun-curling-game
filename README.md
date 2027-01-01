# makefun-curling-game

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/litianling439-oss/makefun-curling-game/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/litianling439-oss/makefun-curling-game/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Skip's Lantern — Midnight Curling.** A complete curling match under the aurora: you (Ember) against the house skip (Frost) over 4 ends, 4 stones each per end, hammer to the team that did not score.

## What's in the game

- **Real curling structure** — 4 ends, hammer passes to the team that did not score, blank ends keep the hammer, hog-line and back-line rules enforced, counting stones ringed in gold, end-by-end scoreboard with running totals.
- **Four calls, your choice every stone** — Draw to the button, Guard the house, Takeout their shot stone, or Freeze against it; each call pre-aims line, weight and curl, then you fine-tune by drag, arrow keys or Space.
- **Curl you can read** — a dotted predicted path bends with your chosen turn (A/D or buttons), and the stone really curls harder as it slows, like pebbled ice.
- **Sweeping that matters** — hold mouse / S / SWEEP while your stone runs: the brush polishes a white lane a stone wide into the ice, friction drops, curl straightens, ice spray flies, and a stamina bar makes you pick your moment. Frost sweeps its own stones too.
- **An AI skip that thinks** — before every throw Frost simulates candidate calls (draw, guard, takeout, freeze, draw behind cover) on the same physics you play, scores the resulting house, and throws the best at three strengths: Rookie, Club, and Skip, which searches weight variations too.
- **Feel and finish** — elastic stone-on-stone collisions with impact rings and screen shake, granite-speckled stones with reflections on lantern-lit ice, aurora and pine silhouettes, synthesized clacks, whooshes and a victory fanfare, confetti and a YOU WIN celebration. Fullscreen on desktop, landscape-friendly on phones, static files with no network requests, source split by job under `game/js/` (layout, rules, AI skip, physics, rink and HUD rendering, input and scenes).

## Run it

```sh
open game/index.html   # or serve the folder: python3 -m http.server
```

Controls: drag from the stone toward the house and release to throw · A/D or the buttons set curl · hold mouse, S or the SWEEP button while your stone runs · arrow keys fine-tune line and weight, Space throws · M mutes.

Screenshots in `screenshots/` are real 1280×720 renders of the game (sweeping with the brush trail, aim with predicted curl path, a final-end takeout call, and the YOU WIN screen), captured from its deterministic play-test scenes (`game/index.html?scene=sweep|aim|takeout|win`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
