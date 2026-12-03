import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const root = import.meta.dirname;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function main() {
  mkdirSync(outputDir, { recursive: true });

  const gameSrc = join(root, 'game');
  const shotsSrc = join(root, 'screenshots');
  const gameDst = join(outputDir, 'game');
  const shotsDst = join(outputDir, 'screenshots');

  cpSync(gameSrc, gameDst, { recursive: true });
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, shotsDst, { recursive: true });
  } else {
    mkdirSync(shotsDst, { recursive: true });
  }

  const caps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };

  try {
    const dossier = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    console.log(`Cinderlap v2 hand-in written to ${outputDir}`);
  } catch (err) {
    console.error('Refusal report:');
    console.error(err && err.message ? err.message : err);
    if (err && err.limit) console.error('limit: ' + err.limit);
    console.error('Hand-in refused: no dossier.json written.');
    process.exit(1);
  }
}

main();