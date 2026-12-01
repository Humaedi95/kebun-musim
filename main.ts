// main.ts — Menyerahkan game "Kebun Musim" ke make.fun.
// Menyalin game/ dan screenshots/ dari repo ke direktori output lalu menulis
// dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Node 22, stdlib saja. Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output.
// Setelah menulis, laporkan ringkasan isi output untuk pemeriksaan cepat.

import { cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

function countTree(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countTree(full);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(full).size;
    }
  }
  return { files, bytes };
}

function main() {
  mkdirSync(outDir, { recursive: true });
  rmSync(join(outDir, 'game'), { recursive: true, force: true });
  rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  const game = countTree(join(outDir, 'game'));
  const shots = countTree(join(outDir, 'screenshots'));
  console.log(`Kebun Musim -> ${outDir}`);
  console.log(`  game/: ${game.files} file, ${game.bytes} byte`);
  console.log(`  screenshots/: ${shots.files} file, ${shots.bytes} byte`);
  console.log(`  dossier.json: ${dossier.length} byte`);
}

main();
