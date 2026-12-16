// Night Market Twins — make.fun hand-in program (Node 22, standard library only).
//
// Copies this repository's game/ and screenshots/ into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes
// dossier.json there with the vendored make.fun library, under the same caps
// the gate enforces. If /output cannot be created (a local run without the
// env var), it falls back to a fresh folder under the OS temp dir — never to
// the current working directory, so running from a read-only cwd still works.

import { cpSync, existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));

// mkdir -p by hand, one segment at a time: the recursive form can spin
// forever on special filesystems (e.g. a path under /proc), and this program
// must always finish well inside its time budget.
function ensureDir(dir: string): void {
  const parts = dir.split('/').filter(Boolean);
  let cur = dir.startsWith('/') ? '' : '.';
  for (const part of parts) {
    cur = `${cur}/${part}`;
    try {
      mkdirSync(cur);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'EEXIST') throw err;
    }
  }
}

function pickOutputDir(): string {
  const wanted = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  try {
    ensureDir(wanted);
    return wanted;
  } catch {
    const fallback = mkdtempSync(join(tmpdir(), 'night-market-twins-'));
    console.error(`note: could not create ${wanted}; writing to ${fallback} instead`);
    return fallback;
  }
}

const outDir = pickOutputDir();

cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
ensureDir(join(outDir, 'screenshots'));
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The gate's caps: 160 KiB of dossier text, at most 4 screenshots of at most
// 256 KiB each, at most 993 entries / 48 MiB under game/, paths ≤ 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`handed in: game/ + screenshots/ + dossier.json (${dossier.length} bytes) -> ${outDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused${err.limit ? ` (cap: ${err.limit})` : ''}: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
