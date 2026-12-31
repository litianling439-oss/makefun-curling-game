// Skip's Lantern — Midnight Curling: entry program (Node 22, standard library only).
//
// The game is static files under game/ with no library and no network
// request, its source split by job (layout, rules, AI skip, physics,
// celebration, rink and HUD rendering, input and scenes): four ends against
// an AI skip that simulates candidate calls before throwing, on a
// lantern-lit sheet under the aurora. Drag to set line and weight, pick a
// curl direction, hold to sweep — the brush polishes a white lane into the
// ice and carries the stone farther. Draw / guard / takeout / freeze calls,
// three skip strengths, an end-by-end scoreboard, hammer on screen,
// synthesized sound, and a YOU WIN celebration.
//
// This program hands the entry in. It copies game/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with the vendored make.fun library. The output is deterministic: the same
// repository always produces the same bytes, run after run, so the grader's
// rebuild of the dossier matches this one exactly.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });

// game/ is index.html plus its js/ modules; screenshots/ holds four
// 1280x720 renders, the first by name (the sweep) being the cover.
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: text_max_bytes shapes the dossier bytes; the rest make
// this program refuse exactly what the scorer would refuse (more than four
// screenshots or one over 256 KiB, an oversized game tree or path).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
