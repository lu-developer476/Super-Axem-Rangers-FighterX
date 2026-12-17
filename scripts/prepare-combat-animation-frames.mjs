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

async function makeFrameSheets(filename, outputDirectory, prefix) {
  const metadata = await sharp(filename, { animated: true, failOn: 'error' }).metadata();
  const frameCount = metadata.pages ?? 1;
  const width = metadata.width;
  const frameHeight = metadata.pageHeight ?? metadata.height;

  if (metadata.format !== 'gif' || frameCount < 2 ||
      !Number.isInteger(width) || !Number.isInteger(frameHeight) ||
      width < 1 || frameHeight < 1) {
    throw new Error('GIF de combate inválido o sin cuadros: ' + path.relative(ROOT, filename));
  }
  if (width > MAX_SHEET_EDGE || frameHeight > MAX_SHEET_EDGE) {
    throw new Error('Un cuadro nativo excede el límite del atlas sin reducirlo: ' + path.relative(ROOT, filename));
  }

  // Sharp decodifica todos los cuadros completos (con transparencia) en una
  // tira vertical. Los originales no se modifican ni se redimensionan.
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

  const maxColumns = Math.max(1, Math.floor(MAX_SHEET_EDGE / width));
  const maxRows = Math.max(1, Math.floor(MAX_SHEET_EDGE / frameHeight));
  const maxFramesPerSheet = maxColumns * maxRows;
  const sheets = [];

  for (let startFrame = 0, sheetIndex = 0;
    startFrame < frameCount;
    startFrame += maxFramesPerSheet, sheetIndex += 1) {
    const pageFrameCount = Math.min(maxFramesPerSheet, frameCount - startFrame);
    const columns = Math.min(maxColumns, pageFrameCount);
    const rows = Math.ceil(pageFrameCount / columns);
    const sheetWidth = columns * width;
    const sheetHeight = rows * frameHeight;
    const sheet = Buffer.alloc(sheetWidth * sheetHeight * 4);

    for (let localFrame = 0; localFrame < pageFrameCount; localFrame += 1) {
      const sourceFrame = startFrame + localFrame;
      const column = localFrame % columns;
      const row = Math.floor(localFrame / columns);
      for (let y = 0; y < frameHeight; y += 1) {
        const sourceStart = ((sourceFrame * frameHeight + y) * width) * 4;
        const targetStart = ((row * frameHeight + y) * sheetWidth + column * width) * 4;
        decoded.data.copy(sheet, targetStart, sourceStart, sourceStart + width * 4);
      }
    }

    const filenamePart = prefix + '-' + String(sheetIndex).padStart(2, '0') + '.png';
    const outputPath = path.join(outputDirectory, filenamePart);
    await sharp(sheet, {
      raw: { width: sheetWidth, height: sheetHeight, channels: 4 },
    }).png({ compressionLevel: 9 }).toFile(outputPath);

    sheets.push({
      filename: filenamePart,
      startFrame,
      frameCount: pageFrameCount,
      columns,
      sheetWidth,
      sheetHeight,
    });
  }

  return { frameCount, frameWidth: width, frameHeight, sheets };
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

  for (const match of imports) {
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
    const details = await makeFrameSheets(sourcePath, FRAME_DIR, hash);
    const entryIndex = entries.length;
    const sheetEntries = [];

    for (let pageIndex = 0; pageIndex < details.sheets.length; pageIndex += 1) {
      const page = details.sheets[pageIndex];
      const variable = 'sheet' + entryIndex + '_' + pageIndex;
      generatedImports.push(
        'import ' + variable + ' from ' +
        JSON.stringify('./combat-gif-frames/' + page.filename) + ';',
      );
      sheetEntries.push(
        'Object.freeze({ url: ' + variable +
        ', startFrame: ' + page.startFrame +
        ', frameCount: ' + page.frameCount +
        ', columns: ' + page.columns +
        ', sheetWidth: ' + page.sheetWidth +
        ', sheetHeight: ' + page.sheetHeight + ' })',
      );
    }

    generatedImports.push(
      'import source' + entryIndex + ' from ' + JSON.stringify(sourceSpecifier + '?url') + ';',
    );
    entries.push(
      '  [source' + entryIndex + ', Object.freeze({ frameCount: ' + details.frameCount +
      ', frameWidth: ' + details.frameWidth +
      ', frameHeight: ' + details.frameHeight +
      ', sheets: Object.freeze([' + sheetEntries.join(', ') + ']) })],',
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
