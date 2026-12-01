// Goldenrow Garden hand-in (Node 22, standard library only): copy this repo's game/ and
// screenshots/ to the output directory and write output dossier.json with buildDossier
// from the vendored make.fun library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for the output directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the rest refuse an
// entry the scorer would refuse (more than 4 screenshots or one over 256 KiB; game/ over
// 993 files or 48 MiB in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier written: ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(listRefusals(out, caps));
  process.exitCode = 1;
}

/** Every refusal buildDossier would make, one line each, so a local run shows them all. */
function listRefusals(dir: string, caps: DossierCaps): string {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  const walk = (path: string, rel: string) => {
    for (const e of readdirSync(path, { withFileTypes: true })) {
      const childRel = rel === '' ? e.name : `${rel}/${e.name}`;
      entries += 1;
      if (Buffer.byteLength(childRel) > GAME_PATH_MAX_BYTES) {
        found.push(`game/${childRel} is a path of ${n(Buffer.byteLength(childRel))} bytes (max ${n(GAME_PATH_MAX_BYTES)})`);
      }
      const full = join(path, e.name);
      if (e.isDirectory()) walk(full, childRel);
      else if (e.isFile()) bytes += lstatSync(full).size;
      else found.push(`game/${childRel} is not a plain file`);
    }
  };
  try {
    walk(gameDir, '');
  } catch {
    found.push('game/ cannot be read');
  }
  if (entries > 993) found.push(`game/ has ${n(entries)} entries (max 993)`);
  if (bytes > 50331648) found.push(`game/ files come to ${n(bytes)} bytes (max 50,331,648)`);
  try {
    const indexBytes = lstatSync(join(gameDir, 'index.html')).size;
    if (indexBytes > INDEX_HTML_MAX_BYTES) found.push(`game/index.html is ${n(indexBytes)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
  } catch {
    found.push('game/index.html is missing');
  }
  const shotsDir = join(dir, 'screenshots');
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
  } catch {
    found.push('screenshots/ cannot be read');
  }
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (shots.length === 0) found.push('screenshots/ holds no image');
  if (shots.length > maxShots) found.push(`screenshots/ has ${n(shots.length)} files (max ${n(maxShots)})`);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters`);
    const size = lstatSync(join(shotsDir, name)).size;
    if (size > maxShotBytes) found.push(`screenshots/${name} is ${n(size)} bytes (max ${n(maxShotBytes)})`);
  }
  if (found.length === 0) return '(no further detail found locally)';
  return found.map((line) => `  ${line}`).join('\n');
}
