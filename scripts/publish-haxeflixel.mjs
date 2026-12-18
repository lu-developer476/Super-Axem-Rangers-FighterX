import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const HAXE_OUTPUT = path.join(ROOT, 'haxeflixel', 'export', 'html5', 'bin');
const RACE_OUTPUT = path.join(DIST, 'games', 'races');

const RUNTIME_ASSETS = [
  'art/source/sprites/results/male/axem-orange/axem-orange-bike.gif',
  'art/source/sprites/results/male/axem-orange/axem-orange-idle.gif',
  'art/source/sprites/results/male/axem-orange/axem-orange-run.gif',
  'art/source/sprites/results/male/axem-orange/axem-orange-dash.gif',
  'art/source/sprites/results/male/axem-orange/axem-orange-jump.gif',
  'art/source/sprites/references/axem-red/axem-red-bike.gif',
  'art/source/sprites/references/axem-red/axem-red-bike-up.gif',
  'art/source/sprites/references/axem-red/axem-red-bike-down.gif',
  'art/source/sprites/references/axem-red/axem-red-aura-channelling-idle.gif',
  'art/source/sprites/references/axem-red/axem-red-aura-channelling-run.gif',
  'art/source/sprites/references/axem-red/axem-red-aura-channelling-dash.gif',
  'art/source/sprites/references/axem-red/axem-red-aura-channelling-jump.gif',
  'art/source/sprites/references/axem-red/super-red/super-red-bike.gif',
  'art/source/sprites/results/male/axem-white/axem-white-bike.gif',
  'art/source/sprites/results/male/axem-white/axem-white-bike-down.gif',
  'art/source/minigames/effects/bike/unpiloted-bike.gif',
  'art/source/minigames/effects/bike/unpiloted-bike_x4.gif',
  'art/source/minigames/effects/bike/bike-shoot.gif',
  'art/source/minigames/effects/bike/bike-special-shoot.gif',
  'art/source/combat/pickups/bomb.png',
];

async function assertFile(filename, label) {
  const info = await fs.stat(filename);
  if (!info.isFile() || info.size === 0) {
    throw new Error(label + ' no existe o está vacío: ' + path.relative(ROOT, filename));
  }
}

async function main() {
  for (const relativePath of [
    'index.html',
    'index.js',
    'minigame-bootstrap.js',
    'manifest/default.json',
  ]) {
    await assertFile(path.join(HAXE_OUTPUT, relativePath), 'Falta el artefacto HTML5 de HaxeFlixel');
  }

  for (const forbiddenPath of [
    path.join(HAXE_OUTPUT, 'assets', 'races'),
    path.join(HAXE_OUTPUT, 'favicon.gif'),
    path.join(HAXE_OUTPUT, 'favicon.png'),
  ]) {
    try {
      await fs.access(forbiddenPath);
      throw new Error('El runtime conserva recursos duplicados fuera de sus fuentes: ' +
        path.relative(ROOT, forbiddenPath));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }

  await fs.rm(RACE_OUTPUT, { recursive: true, force: true });
  await fs.mkdir(RACE_OUTPUT, { recursive: true });
  await fs.cp(HAXE_OUTPUT, RACE_OUTPUT, { recursive: true });

  for (const relativePath of RUNTIME_ASSETS) {
    const sourcePath = path.join(ROOT, relativePath);
    await assertFile(sourcePath, 'Falta el recurso fuente');
    const outputPath = path.join(DIST, relativePath);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.copyFile(sourcePath, outputPath);
  }

  console.log('Runtime HaxeFlixel incluido en dist/games/races; los sprites conservan su jerarquía fuente art/source/sprites/.');
}

main().catch((error) => {
  console.error('Falló la preparación del runtime HaxeFlixel:', error);
  process.exitCode = 1;
});
