// SUNGROVE — the hand-in program (Node 22, standard library only).
// Competition: best-gardening-game-20261201-2200 ("Make the best gardening game").
// Kit: bundle dad04717a8c4e2a38dca08dae646c5a6dccf33a51e1a50d25e57ebdb9d51165d,
// harness@ec3b1cf8, scorer@83b7268e — downloaded fresh 2026-12-02.
// It copies this repository's game/ and screenshots/ beside this file into
// /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the kit's buildDossier, the summary the judge
// reads. It does nothing time- or order-dependent — plain file copies plus a
// dossier built from them — so the grader's two runs write identical bytes.
//
// Run it locally first:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The scorer's caps, from the competition's gate: the dossier text is
// capped at 160 KiB; at most 4 screenshots of at most 256 KiB each;
// game/ holds at most 993 files and directories and 48 MiB in all,
// with no path over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function abort(message: string): never {
  console.error(`sungrove main.ts: ${message}`);
  process.exit(1);
}

// Walk a directory tree the way the scorer counts it: every entry, plain
// files and directories only, with the total file bytes.
function walkTree(root: string): { entries: number; bytes: number } {
  let entries = 0;
  let bytes = 0;
  const pending: string[] = [root];
  while (pending.length > 0) {
    const dir = pending.pop()!;
    for (const item of readdirSync(dir, { withFileTypes: true })) {
      entries += 1;
      const full = join(dir, item.name);
      if (item.isDirectory()) {
        pending.push(full);
      } else if (item.isFile()) {
        bytes += lstatSync(full).size;
      } else {
        abort(`${full.slice(root.length + 1)} is not a plain file or directory`);
      }
    }
  }
  return { entries, bytes };
}

function listShots(dir: string): string[] {
  return readdirSync(dir).filter((name) => !name.startsWith('.')).sort();
}

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');

if (!existsSync(join(gameDir, 'index.html'))) {
  abort('game/index.html is missing — the page a browser opens');
}
if (!existsSync(shotsDir) || listShots(shotsDir).length === 0) {
  abort('screenshots/ holds no image — the first by name is the cover');
}

mkdirSync(outDir, { recursive: true });
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

// Refuse early, with a plain reason, when the entry is one the sealed
// scorer would refuse: the local run is where that is read, not the grade.
const gameStats = walkTree(join(outDir, 'game'));
if (gameStats.entries > caps.game_max_files) {
  abort(`game/ has ${gameStats.entries} files and directories (max ${caps.game_max_files})`);
}
if (gameStats.bytes > caps.game_max_bytes) {
  abort(`game/ comes to ${gameStats.bytes} bytes (max ${caps.game_max_bytes})`);
}
const indexBytes = lstatSync(join(outDir, 'game', 'index.html')).size;
if (indexBytes > INDEX_HTML_MAX_BYTES) {
  abort(`game/index.html is ${indexBytes} bytes (max ${INDEX_HTML_MAX_BYTES})`);
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    const shots = listShots(join(outDir, 'screenshots'));
    const notes: string[] = [`buildDossier refused the entry: ${err.message}`];
    if (shots.length > maxShots) notes.push(`screenshots/ has ${shots.length} files (max ${maxShots})`);
    for (const name of shots) {
      const size = lstatSync(join(outDir, 'screenshots', name)).size;
      if (size > maxShotBytes) notes.push(`screenshots/${name} is ${size} bytes (max ${maxShotBytes})`);
    }
    abort(notes.join('\nsungrove main.ts: '));
  }
  throw err;
}

const dossierBytes = lstatSync(join(outDir, 'dossier.json')).size;
console.log(
  `Sungrove handed in: game/ (${gameStats.entries} entries, ${gameStats.bytes} bytes), ` +
  `${listShots(join(outDir, 'screenshots')).length} screenshots, ` +
  `dossier.json (${dossierBytes} bytes) -> ${outDir}`,
);
