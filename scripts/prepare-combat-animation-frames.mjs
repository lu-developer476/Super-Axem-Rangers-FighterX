import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST_PATH = path.join(ROOT, 'src', 'infrastructure', 'assets', 'combatGifManifest.js');
const GENERATED_DIR = path.join(ROOT, 'src', 'generated');
const FRAME_DIR = path.join(GENERATED_DIR, 'combat-gif-frames');
const GENERATED_MANIFEST = path.join(GENERATED_DIR, 'combatAnimationFrames.js');
const MAX_SHEET_EDGE = 8192;

async function makeFrameSheet(filename, outputPath) {
  const metadata = await sharp(filename, { animated: true, failOn: 'error' }).metadata();
  const frameCount = metadata.pages ?? 1;
  const width = metadata.width;
  const frameHeight = metadata.pageHeight ?? metadata.height;

  if (metadata.format !== 'gif' || frameCount < 2 ||
      !Number.isInteger(width) || !Number.isInteger(frameHeight) ||
      width < 1 || frameHeight < 1) {
    throw new Error('GIF de combate inválido o sin cuadros: ' + path.relative(ROOT, filename));
  }

  const decoded = await sharp(filename, { animated: true, failOn: 'error' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const channels = decoded.info.channels;
  const stackedHeight = Math.floor(decoded.data.length / (width * channels));

  if (channels !== 4 || stackedHeight !== frameHeight * frameCount) {
    throw new Error(
      'No se pudieron separar todos los cuadros de ' + path.relative(ROOT, filename) +
      ' (esperados: ' + frameCount + ', alto decodificado: ' + stackedHeight + ').',
    );
  }

  const columns = Math.max(1, Math.min(frameCount, Math.floor(MAX_SHEET_EDGE / width)));
  const rows = Math.ceil(frameCount / columns);
  const sheetWidth = columns * width;
  const sheetHeight = rows * frameHeight;
  if (sheetHeight > MAX_SHEET_EDGE) {
    throw new Error('La secuencia excede el tamaño máximo del atlas: ' + path.relative(ROOT, filename));
  }

  const sheet = Buffer.alloc(sheetWidth * sheetHeight * 4);
  for (let frame = 0; frame < frameCount; frame += 1) {
    const column = frame % columns;
    const row = Math.floor(frame / columns);
    for (let y = 0; y < frameHeight; y += 1) {
      const sourceStart = ((frame * frameHeight + y) * width) * 4;
      const targetStart = ((row * frameHeight + y) * sheetWidth + column * width) * 4;
      decoded.data.copy(sheet, targetStart, sourceStart, sourceStart + width * 4);
    }
  }

  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await sharp(sheet, {
    raw: { width: sheetWidth, height: sheetHeight, channels: 4 },
  }).png({ compressionLevel: 9 }).toFile(outputPath);

  return { frameCount, frameWidth: width, frameHeight, columns, sheetWidth, sheetHeight };
}

async function main() {
  const manifestSource = await fs.readFile(MANIFEST_PATH, 'utf8');
  const imports = [...manifestSource.matchAll(
    /import\s+\w+\s+from\s+['"]([^'"]+\.gif)\?url['"];?/g,
  )];

  if (!imports.length) throw new Error('No se encontraron GIF importados en combatGifManifest.js.');

  await fs.rm(FRAME_DIR, { recursive: true, force: true });
  await fs.mkdir(FRAME_DIR, { recursive: true });

  const generatedImports = [];
  const entries = [];
  const seen = new Set();

  for (const [index, match] of imports.entries()) {
    const importPath = match[1];
    const sourcePath = path.resolve(path.dirname(MANIFEST_PATH), importPath);
    if (!sourcePath.startsWith(ROOT + path.sep)) {
      throw new Error('El GIF de combate queda fuera del repositorio: ' + importPath);
    }
    if (seen.has(sourcePath)) continue;
    seen.add(sourcePath);

    await fs.access(sourcePath);
    const relativeSource = path.relative(GENERATED_DIR, sourcePath).split(path.sep).join('/');
    const sourceSpecifier = relativeSource.startsWith('.') ? relativeSource : './' + relativeSource;
    const hash = crypto.createHash('sha1').update(path.relative(ROOT, sourcePath)).digest('hex').slice(0, 10);
    const frameFilename = hash + '.png';
    const framePath = path.join(FRAME_DIR, frameFilename);
    const frameSpecifier = './combat-gif-frames/' + frameFilename;
    const details = await makeFrameSheet(sourcePath, framePath);

    generatedImports.push(
      'import source' + entries.length + ' from ' + JSON.stringify(sourceSpecifier + '?url') + ';',
      'import sheet' + entries.length + ' from ' + JSON.stringify(frameSpecifier + '?url') + ';',
    );
    entries.push(
      '  [source' + (entries.length) + ', Object.freeze({ sheet: sheet' + (entries.length) +
      ', frameCount: ' + details.frameCount +
      ', frameWidth: ' + details.frameWidth +
      ', frameHeight: ' + details.frameHeight +
      ', columns: ' + details.columns +
      ', sheetWidth: ' + details.sheetWidth +
      ', sheetHeight: ' + details.sheetHeight + ' })],',
    );
  }

  const moduleSource = [
    '// Generado por scripts/prepare-combat-animation-frames.mjs. No editar.',
    ...generatedImports,
    '',
    'export const COMBAT_FRAME_SEQUENCES = new Map([',
    ...entries,
    ']);',
    '',
  ].join('\n');

  await fs.mkdir(GENERATED_DIR, { recursive: true });
  await fs.writeFile(GENERATED_MANIFEST, moduleSource);
  console.log('Secuencias de cuadros generadas para ' + entries.length + ' GIF originales de combate.');
}

main().catch((error) => {
  console.error('Falló la preparación de animaciones de combate:', error);
  process.exitCode = 1;
});
