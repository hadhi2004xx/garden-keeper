// Garden Keeper: Four Seasons - handover program (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop browser loads
// offline. This program hands it in: it copies game/ and screenshots/ beside this file to
// the output directory and writes dossier.json with the vendored make.fun library.
// Before writing the dossier it runs my own Garden Keeper checks: every screenshot must
// be present and in range, and the game's source must still carry the four things the
// bounty demands on screen - multi-stage beds, the watering can in hand, the seed and
// harvest inventories, and the season calendar - so a build that quietly lost one of
// them fails here, loudly, instead of in front of the judge.
//
// Serve the game locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The on-screen evidence the gardening bounty requires, as markers in my render source. */
const REQUIRED_EVIDENCE: { label: string; file: string; marker: string }[] = [
  { label: 'beds with crops at several growth stages', file: 'game/src/render.js', marker: 'STAGE_NAMES' },
  { label: 'watering can in hand', file: 'game/src/render.js', marker: 'Watering Can' },
  { label: 'seed inventory', file: 'game/src/render.js', marker: 'SEED INVENTORY' },
  { label: 'harvest inventory', file: 'game/src/render.js', marker: 'HARVEST INVENTORY' },
  { label: 'season calendar on screen', file: 'game/src/render.js', marker: 'SEASON CALENDAR' },
  { label: 'four crop species in the catalogue', file: 'game/src/config.js', marker: 'Sunflower' },
  { label: 'growth simulated day by day', file: 'game/src/world.js', marker: 'endDay' },
];

/** Check the required evidence markers and the screenshot files; returns problem lines. */
function gardenKeeperProblems(root: string): string[] {
  const problems: string[] = [];
  for (const item of REQUIRED_EVIDENCE) {
    const path = join(root, item.file);
    if (!existsSync(path)) {
      problems.push(`missing source file for ${item.label}: ${item.file}`);
    } else if (!readFileSync(path, 'utf8').includes(item.marker)) {
      problems.push(`${item.label} no longer marked in ${item.file} (looked for "${item.marker}")`);
    }
  }
  const shotsDir = join(root, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} files; Garden Keeper hands in 3 or 4`);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
    if (bytes === 0) problems.push(`screenshots/${name} is empty`);
  }
  return problems;
}

/** One-line summary of the garden this entry hands in, printed after a clean dossier. */
function gardenSummary(root: string): string {
  const config = readFileSync(join(root, 'game/src/config.js'), 'utf8');
  const crops = [...config.matchAll(/id: '[a-z]+', name: '([A-Za-z]+)'/g)].map((m) => m[1]);
  const shots = readdirSync(join(root, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  return `Garden Keeper dossier ready: crops ${crops.join(', ')}; screenshots ${shots.join(', ')}.`;
}

const problems = gardenKeeperProblems(here);
if (problems.length > 0) {
  for (const line of problems) console.error(`main.ts: ${line}`);
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log(gardenSummary(here));
  } catch (err) {
    console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 1;
  }
}
