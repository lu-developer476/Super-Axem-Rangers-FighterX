import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE_SUFFIX = '?v=20261218';
const SOURCE_FAVICON = path.join(ROOT, 'public', 'favicon.gif');

async function validateGif(filename, label, expectedSize = null) {
  const stat = await fs.stat(filename).catch(() => null);
  assert.ok(stat?.isFile() && stat.size > 0, label + ': el archivo no existe o está vacío.');

  const metadata = await sharp(filename, { animated: true, failOn: 'error' }).metadata();
  assert.equal(metadata.format, 'gif', label + ': el formato debe ser GIF.');
  assert.ok(Number.isInteger(metadata.width) && metadata.width > 0, label + ': ancho inválido.');
  const frameHeight = metadata.pageHeight ?? metadata.height;
  assert.ok(Number.isInteger(frameHeight) && frameHeight > 0, label + ': alto inválido.');
  if (expectedSize !== null) {
    assert.equal(metadata.width, expectedSize, label + ': ancho incorrecto.');
    assert.equal(frameHeight, expectedSize, label + ': alto incorrecto.');
  }
  return metadata;
}

function validateHtmlFavicon(filename, label) {
  const html = filename;
  const iconTags = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(([tag]) => tag)
    .filter((tag) => /\brel\s*=\s*["'](?:icon|shortcut icon)["']/i.test(tag));

  assert.equal(iconTags.length, 2, label + ': debe declarar exactamente icon y shortcut icon.');
  for (const rel of ['icon', 'shortcut icon']) {
    const tag = iconTags.find((candidate) =>
      new RegExp('\\brel\\s*=\\s*["\\']' + rel.replace(' ', '\\s+') + '["\\']', 'i').test(candidate)
    );
    assert.ok(tag, label + ': falta rel=' + rel + '.');
    assert.match(tag, /\btype\s*=\s*["']image\/gif["']/i, label + ': el icono debe declarar MIME image/gif.');
    assert.match(tag, /\bsizes\s*=\s*["']any["']/i, label + ': falta sizes=any.');
    assert.match(tag, new RegExp('\\bhref\\s*=\\s*["\\']/favicon\\.gif' + CACHE_SUFFIX.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '["\\']', 'i'),
      label + ': la pestaña debe cargar /favicon.gif.');
  }
  assert.doesNotMatch(html, /rel\s*=\s*["'](?:shortcut )?icon["'][^>]*favicon\.(?:ico|png)/i,
    label + ': no debe declarar otro favicon.');
}

async function main() {
  const original = await fs.readFile(SOURCE_FAVICON);
  const canonical = await fs.readFile(path.join(ROOT, 'art', 'source', 'favicon.gif'));
  assert.ok(original.equals(canonical),
    'public/favicon.gif y art/source/favicon.gif deben ser exactamente el mismo recurso.');

  await validateGif(SOURCE_FAVICON, 'favicon original');
  await validateGif(path.join(ROOT, 'dist', 'favicon.gif'), 'favicon publicado', 64);

  const htmlTargets = [
    ['index.html', 'página principal'],
    ['haxeflixel/templates/html5/template/index.html', 'plantilla HaxeFlixel'],
    ['haxeflixel/export/html5/bin/index.html', 'HTML exportado HaxeFlixel'],
    ['dist/index.html', 'página principal compilada'],
    ['dist/games/races/index.html', 'página de minijuegos publicada'],
  ];

  for (const [relativePath, label] of htmlTargets) {
    const filename = path.join(ROOT, relativePath);
    const html = await fs.readFile(filename, 'utf8');
    validateHtmlFavicon(html, label);
  }

  console.log('Favicon validado: GIF original, copia publicada 64x64 y todas las páginas usan el mismo icono.');
}

main().catch((error) => {
  console.error('Falló la validación del favicon:', error);
  process.exitCode = 1;
});
