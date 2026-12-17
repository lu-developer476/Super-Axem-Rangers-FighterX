import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import ASSET_STANDARDS from '../../../art/source/sprites/asset-standards.json';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const absolute = (relativePath) => path.join(ROOT, relativePath);

async function collectGifFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectGifFiles(fullPath));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.gif')) files.push(fullPath);
  }
  return files;
}

describe('Estándares de recursos originales', () => {
  it('declara las carpetas reales de los Rangers en el árbol actual', async () => {
    for (const directory of ASSET_STANDARDS.categories.rangerAssets.directories) {
      await expect(fs.access(absolute(directory))).resolves.toBeUndefined();
    }
  });

  it('conserva el tamaño nativo esperado de los GIF de acción', () => {
    expect(ASSET_STANDARDS.categories.actionGif).toMatchObject({
      width: 150,
      height: 100,
      canvasPolicy: 'fixed-native-frame',
      pixelScale: '1:1',
      allowResampling: false,
      allowCropping: false,
    });
  });

  it('valida sin alterar los GIF de movimiento de cada carpeta registrada', async () => {
    for (const directory of ASSET_STANDARDS.categories.actionGif.directories) {
      const files = await collectGifFiles(absolute(directory));
      expect(files.length, directory).toBeGreaterThan(0);
      for (const filename of files) {
        const metadata = await sharp(filename, { animated: true, failOn: 'error' }).metadata();
        expect(metadata.format, filename).toBe('gif');
        expect(metadata.width, filename).toBeGreaterThan(0);
        expect(metadata.pageHeight ?? metadata.height, filename).toBeGreaterThan(0);
        expect(metadata.pages, filename).toBeGreaterThan(1);
      }
    }
  });

  it('conserva las dimensiones lógicas de texturas y retratos', () => {
    expect([
      ASSET_STANDARDS.categories.combatTexture.width,
      ASSET_STANDARDS.categories.combatTexture.height,
    ]).toEqual([53, 83]);
    expect([
      ASSET_STANDARDS.categories.menuPortrait.width,
      ASSET_STANDARDS.categories.menuPortrait.height,
    ]).toEqual([104, 150]);
  });

  it('declara y decodifica las hojas de referencia PNG', async () => {
    expect(ASSET_STANDARDS.categories.referenceSheet.files.length).toBeGreaterThan(0);
    for (const relativePath of ASSET_STANDARDS.categories.referenceSheet.files) {
      const filename = absolute(relativePath);
      const metadata = await sharp(filename, { failOn: 'error' }).metadata();
      expect(metadata.format, relativePath).toBe('png');
      expect(metadata.width, relativePath).toBeGreaterThan(0);
      expect(metadata.height, relativePath).toBeGreaterThan(0);
      const decoded = await sharp(filename, { failOn: 'error' }).stats();
      expect(decoded.channels.length, relativePath).toBeGreaterThan(0);
    }
  });

  it('valida la fuente GIF de la moto Orange usada por el minijuego', async () => {
    const relativePath = ASSET_STANDARDS.categories.minigameRaceAssets.files[0];
    const filename = absolute(relativePath);
    const metadata = await sharp(filename, { animated: true, failOn: 'error' }).metadata();
    expect(metadata.format).toBe('gif');
    expect([metadata.width, metadata.pageHeight ?? metadata.height]).toEqual([
      ASSET_STANDARDS.categories.minigameRaceAssets.width,
      ASSET_STANDARDS.categories.minigameRaceAssets.height,
    ]);
    expect(metadata.pages).toBeGreaterThanOrEqual(
      ASSET_STANDARDS.categories.minigameRaceAssets.minimumFrames,
    );
  });

  it('documenta la política inmutable de los efectos de combate', () => {
    expect(ASSET_STANDARDS.categories.effectAnimation).toMatchObject({
      assetPolicy: 'manual-immutable',
      alphaRequired: true,
      minimumFrames: 2,
    });
  });
});
