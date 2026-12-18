import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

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

async function prepareBrowserFavicon() {
  const sourcePath = path.join(ROOT, 'public', 'favicon.gif');
  const outputPath = path.join(DIST, 'favicon.gif');
  await assertFile(sourcePath, 'Falta el favicon GIF original');

  const sourceMetadata = await sharp(sourcePath, { animated: true, failOn: 'error' }).metadata();
  const sourceFrames = sourceMetadata.pages ?? 1;
  const sourceFrameHeight = sourceMetadata.pageHeight ?? sourceMetadata.height;
  if (sourceMetadata.format !== 'gif' ||
      !Number.isInteger(sourceMetadata.width) ||
      !Number.isInteger(sourceFrameHeight) ||
      sourceMetadata.width < 1 ||
      sourceFrameHeight < 1) {
    throw new Error('public/favicon.gif no contiene un GIF válido.');
  }

  // Conserva todos los cuadros del GIF original, pero entrega un icono cuadrado
  // pequeño que los navegadores pueden decodificar como favicon sin reescalar
  // una imagen de gran tamaño en cada pestaña.
  await sharp(sourcePath, { animated: true, failOn: 'error' })
    .resize({
      width: 64,
      height: 64,
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .gif()
    .toFile(outputPath);

  const faviconMetadata = await sharp(outputPath, { animated: true, failOn: 'error' }).metadata();
  const faviconFrames = faviconMetadata.pages ?? 1;
  const faviconFrameHeight = faviconMetadata.pageHeight ?? faviconMetadata.height;
  const faviconStat = await fs.stat(outputPath);
  if (faviconMetadata.format !== 'gif' ||
      faviconMetadata.width !== 64 ||
      faviconFrameHeight !== 64 ||
      faviconFrames !== sourceFrames ||
      faviconStat.size === 0) {
    throw new Error('El favicon GIF optimizado no conserva los valores esperados: ' + JSON.stringify({ source: { format: sourceMetadata.format, width: sourceMetadata.width, height: sourceMetadata.height, pageHeight: sourceMetadata.pageHeight, pages: sourceMetadata.pages, frames: sourceFrames }, output: { format: faviconMetadata.format, width: faviconMetadata.width, height: faviconMetadata.height, pageHeight: faviconMetadata.pageHeight, pages: faviconMetadata.pages, frames: faviconFrames, bytes: faviconStat.size } }));
  }

  console.log('Favicon GIF publicado y validado: 64x64, ' + faviconFrames + ' cuadros, ' + faviconStat.size + ' bytes.');
}

async function main() {
  await prepareBrowserFavicon();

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
