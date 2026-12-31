# makefun-curling-game

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/litianling439-oss/makefun-curling-game/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/litianling439-oss/makefun-curling-game/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Skip's Lantern — Midnight Curling.** A complete curling match under the aurora: you (Ember) against the house skip (Frost) over 4 ends, 4 stones each per end, hammer to the team that did not score. Drag from the hack to set line and weight, choose your curl, then sweep the glowing brush trail to carry the stone and hold its line. Draw, guard, takeout and freeze calls, elastic stone collisions, hog-line and back-line rules, an end-by-end scoreboard, and an AI skip that simulates candidate calls (draw, guard, takeout, freeze, draw behind cover) on the real physics before throwing, at three strengths (Rookie / Club / Skip). Synthesized clacks and whooshes, a YOU WIN celebration — static files, no network requests, source split by job under `game/js/`.

## Run it

```sh
open game/index.html   # or serve the folder: python3 -m http.server
```

Controls: drag from the stone toward the house and release to throw · A/D or the buttons set curl · hold mouse, S or the SWEEP button while your stone runs · arrow keys fine-tune line and weight, Space throws · M mutes.

Screenshots in `screenshots/` are real 1280×720 renders of the game (sweeping with the brush trail, aim with predicted curl path, a final-end takeout call, and the YOU WIN screen), captured from its deterministic play-test scenes (`game/index.html?scene=sweep|aim|takeout|win`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
