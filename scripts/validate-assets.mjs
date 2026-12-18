import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const standards = JSON.parse(await fs.readFile(
  path.join(ROOT, 'art', 'source', 'sprites', 'asset-standards.json'),
  'utf8',
));

const absolute = (relativePath) => path.join(ROOT, relativePath);

async function exists(filename) {
  try {
    await fs.access(filename);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

async function collectFiles(directory, recursive = true) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory() && recursive) files.push(...await collectFiles(filename, true));
    else if (entry.isFile()) files.push(filename);
  }
  return files;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function validateRangerAssets() {
  const category = standards.categories.rangerAssets;
  const actionGif = standards.categories.actionGif;
  let pngCount = 0;
  let gifCount = 0;

  for (const relativeDirectory of category.directories) {
    const directory = absolute(relativeDirectory);
    assert(await exists(directory), 'No existe el directorio de recursos Ranger: ' + relativeDirectory);
    const files = await collectFiles(directory, category.recursive === true);
    const unexpectedFiles = files.filter((filename) =>
      !/\.(png|gif)$/i.test(filename) && path.basename(filename) !== '.gitkeep'
    );
    assert(unexpectedFiles.length === 0,
      relativeDirectory + ': formato Ranger no admitido: ' +
      unexpectedFiles.map((filename) => path.relative(ROOT, filename)).join(', '));
    const imageFiles = files.filter((filename) => /\.(png|gif)$/i.test(filename));
    assert(imageFiles.length > 0, 'No hay imágenes Ranger en ' + relativeDirectory);

    for (const filename of imageFiles.sort()) {
      const relativePath = path.relative(ROOT, filename).split(path.sep).join('/');
      const extension = path.extname(filename).slice(1).toLowerCase();
      const size = (await fs.stat(filename)).size;
      assert(size > 0, relativePath + ': archivo vacío.');

      const animated = extension === 'gif';
      const options = animated ? { animated: true, failOn: 'error' } : { failOn: 'error' };
      const metadata = await sharp(filename, options).metadata();
      assert(metadata.format === extension, relativePath + ': extensión y formato real no coinciden.');
      assert(Number.isInteger(metadata.width) && metadata.width > 0, relativePath + ': ancho inválido.');
      const height = metadata.pageHeight ?? metadata.height;
      assert(Number.isInteger(height) && height > 0, relativePath + ': alto inválido.');

      if (animated) {
        assert(Number.isInteger(metadata.pages) && metadata.pages > 1, relativePath + ': GIF sin animación.');
        const delays = Array.isArray(metadata.delay) ? metadata.delay : [metadata.delay];
        assert(delays.length === metadata.pages, relativePath + ': temporización de cuadros incompleta.');
        assert(delays.every((delay) => Number.isFinite(delay) && delay > 0), relativePath + ': temporización inválida.');
        if (actionGif.alphaRequired) assert(metadata.hasAlpha, relativePath + ': falta canal alfa.');
        // No se fuerza una geometría común a carpetas que conservan artes de referencia
        // con tamaños nativos distintos (por ejemplo teleport-x4 y animaciones auxiliares).

        // Decodifica todos los cuadros sin generar una versión derivada del GIF.
        const decoded = await sharp(filename, options).ensureAlpha().raw().toBuffer();
        assert(decoded.length > 0, relativePath + ': no se pudieron decodificar los cuadros.');
        gifCount += 1;
      } else {
        const decoded = await sharp(filename, { failOn: 'error' }).stats();
        assert(Array.isArray(decoded.channels) && decoded.channels.length > 0,
          relativePath + ': no se pudo decodificar el PNG.');
        pngCount += 1;
      }
    }
  }

  const artwork = standards.categories.characterArtwork;
  for (const relativePath of artwork.additionalReferences ?? []) {
    const filename = absolute(relativePath);
    assert(await exists(filename), 'No existe el artwork de referencia: ' + relativePath);
    const metadata = await sharp(filename, { failOn: 'error' }).metadata();
    assert(metadata.format === 'png', relativePath + ': el artwork debe ser PNG.');
    assert(metadata.width > 0 && metadata.height > 0, relativePath + ': dimensiones inválidas.');
    await sharp(filename, { failOn: 'error' }).stats();
  }

  return { pngCount, gifCount };
}

async function validateReferenceSheets() {
  const category = standards.categories.referenceSheet;
  for (const relativePath of category.files ?? []) {
    const filename = absolute(relativePath);
    assert(await exists(filename), 'No existe el spritesheet de referencia: ' + relativePath);
    const size = (await fs.stat(filename)).size;
    assert(size > 0, relativePath + ': archivo vacío.');
    const metadata = await sharp(filename, { failOn: 'error' }).metadata();
    assert(metadata.format === (category.format ?? 'png'), relativePath + ': formato incorrecto.');
    assert(metadata.width > 0 && metadata.height > 0, relativePath + ': dimensiones inválidas.');
    const decoded = await sharp(filename, { failOn: 'error' }).stats();
    assert(decoded.channels.length > 0, relativePath + ': decodificación incompleta.');
  }
  return category.files?.length ?? 0;
}

async function validateMinigameRaceAssets() {
  const category = standards.categories.minigameRaceAssets;
  const canonicalOrangeBike = 'art/source/sprites/results/male/axem-orange/axem-orange-bike.gif';
  assert(category.files.includes(canonicalOrangeBike),
    'La moto de Axem Orange debe conservar su origen en sprites/results/male/axem-orange/.');
  assert(!category.files.includes('art/source/minigames/effects/bike/axem-orange-bike.gif'),
    'El GIF de Axem Orange no pertenece a minigames/effects/bike/.');
  for (const relativePath of category.files ?? []) {
    const filename = absolute(relativePath);
    assert(await exists(filename), 'No existe el GIF de carrera fuente: ' + relativePath);
    const metadata = await sharp(filename, { animated: true, failOn: 'error' }).metadata();
    assert(metadata.format === category.format, relativePath + ': formato incorrecto.');
    assert(metadata.width === category.width, relativePath + ': ancho de cuadro incorrecto.');
    assert((metadata.pageHeight ?? metadata.height) === category.height,
      relativePath + ': alto de cuadro incorrecto.');
    assert(Number.isInteger(metadata.pages) && metadata.pages >= category.minimumFrames,
      relativePath + ': animación incompleta.');
    assert(metadata.hasAlpha || !category.alphaRequired, relativePath + ': falta canal alfa.');
    const decoded = await sharp(filename, { animated: true, failOn: 'error' })
      .ensureAlpha().raw().toBuffer();
    assert(decoded.length > 0, relativePath + ': no se pudo decodificar la animación.');
  }
  return category.files?.length ?? 0;
}

async function validateEffectGifs() {
  const category = standards.categories.effectAnimation;
  const files = [];
  for (const relativeDirectory of category.directories) {
    const directory = absolute(relativeDirectory);
    assert(await exists(directory), 'No existe el directorio de efectos: ' + relativeDirectory);
    files.push(...(await collectFiles(directory, true)).filter((filename) => filename.toLowerCase().endsWith('.gif')));
  }

  assert(files.length > 0, 'No se encontraron GIF manuales de efectos.');
  for (const filename of files.sort()) {
    const relativePath = path.relative(ROOT, filename).split(path.sep).join('/');
    const metadata = await sharp(filename, { animated: true, failOn: 'error' }).metadata();
    assert(metadata.format === 'gif', relativePath + ': formato incorrecto.');
    assert(metadata.width > 0 && (metadata.pageHeight ?? metadata.height) > 0,
      relativePath + ': dimensiones inválidas.');
    assert(metadata.hasAlpha || !category.alphaRequired, relativePath + ': falta transparencia.');
    assert(Number.isInteger(metadata.pages) && metadata.pages >= category.minimumFrames,
      relativePath + ': cantidad insuficiente de cuadros.');
    const delays = Array.isArray(metadata.delay) ? metadata.delay : [metadata.delay];
    assert(delays.length === metadata.pages && delays.every((delay) => Number.isFinite(delay) && delay > 0),
      relativePath + ': temporización de cuadros inválida.');
    const decoded = await sharp(filename, { animated: true, failOn: 'error' })
      .ensureAlpha().raw().toBuffer();
    assert(decoded.length > 0, relativePath + ': no se pudo decodificar la animación.');
  }
  return files.length;
}

async function main() {
  const ranger = await validateRangerAssets();
  const raceAssets = await validateMinigameRaceAssets();
  const sheets = await validateReferenceSheets();
  const effects = await validateEffectGifs();
  console.log(
    'Validación de solo lectura correcta: ' + ranger.pngCount + ' PNG Ranger, ' +
    ranger.gifCount + ' GIF Ranger, ' + raceAssets + ' GIF de minijuego, ' +
    sheets + ' spritesheets y ' + effects + ' GIF de efectos manuales.',
  );
}

main().catch((error) => {
  console.error('Falló la validación de recursos gráficos:', error);
  process.exitCode = 1;
});
