// Sprout Hollow — entry program.
//
// Hands the game in: copies game/ and screenshots/ from this repository into
// the output directory (MAKEFUN_OUTPUT_DIR outside the grader, /output on it)
// and writes output/dossier.json with buildDossier from the vendored kit
// library. Run it with plain `node main.ts`; no flags, no build, no install.
//
// The output is deterministic: the same repository writes the same bytes,
// so running it twice gives byte-identical results.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// ---------------------------------------------------------------- locations

/** The repository root: the directory holding this file. */
const repoRoot = dirname(fileURLToPath(import.meta.url));

/** Where the entry goes: the grader's /output, or MAKEFUN_OUTPUT_DIR locally. */
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const gameSrc = join(repoRoot, 'game');
const shotsSrc = join(repoRoot, 'screenshots');

// ---------------------------------------------------------------- the caps

/** The scorer's own caps (competition gate): only text_max_bytes shapes the
 * dossier's bytes; the others refuse an entry past them. */
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

/** How few screenshots the bounty takes: the gate wants 3 or 4. */
const MIN_SHOTS = 3;

// ---------------------------------------------------------------- helpers

/** A directory's plain files, by name, ignoring dotfiles. */
function plainFiles(dir: string): string[] {
  return readdirSync(dir).filter((name) => {
    if (name.startsWith('.')) return false;
    try {
      return statSync(join(dir, name)).isFile();
    } catch {
      return false;
    }
  });
}

/** Fail with a message on stderr and a nonzero exit, naming what is wrong. */
function fail(message: string): never {
  console.error(`sprout-hollow: ${message}`);
  process.exit(1);
}

// ---------------------------------------------------------------- the hand-in

// The game must be there, with its page at the root.
if (!existsSync(gameSrc) || !statSync(gameSrc).isDirectory()) {
  fail('game/: no such directory — the entry needs game/ with index.html at its root');
}
if (!existsSync(join(gameSrc, 'index.html'))) {
  fail('game/index.html: no such file — a game is a directory of static files, its index.html at its root');
}

// The screenshots must be there too, three or four of them.
if (!existsSync(shotsSrc) || !statSync(shotsSrc).isDirectory()) {
  fail('screenshots/: no such directory — the entry needs 3 or 4 screenshots of the game');
}
const shots = plainFiles(shotsSrc).sort();
if (shots.length < MIN_SHOTS) {
  fail(`screenshots/: only ${shots.length} image(s), the bounty takes ${MIN_SHOTS} or 4`);
}
if (shots.length > DOSSIER_CAPS.screenshots.max) {
  fail(`screenshots/: ${shots.length} images, the bounty takes at most ${DOSSIER_CAPS.screenshots.max}`);
}

// Copy the game and its screenshots into the output directory, fresh.
mkdirSync(outDir, { recursive: true });
cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

// Write the dossier from what was just copied, so it describes exactly
// what the grader will read.
const dossier = buildDossier(outDir, DOSSIER_CAPS);
writeFileSync(join(outDir, 'dossier.json'), dossier);

const gameCount = plainFiles(join(outDir, 'game')).length;
console.log(
  `sprout-hollow: wrote ${outDir} — game/ (${gameCount} top-level file(s)), ` +
    `screenshots/ (${shots.join(', ')}), dossier.json (${dossier.length} bytes)`,
);
