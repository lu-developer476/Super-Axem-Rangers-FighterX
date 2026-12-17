import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { AI_ONLY_RANGER_VARIANTS, PLAYER_SELECTABLE_RANGERS, genderForRanger, isAvailableRangerVariant, isPlayerSelectableRanger } from '../../domain/rangers/rangerVariants.js';
import ASSET_STANDARDS from '../../../art/source/sprites/asset-standards.json';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const absolute = (relativePath) => path.join(ROOT, relativePath);

async function collectImageFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectImageFiles(fullPath));
    else if (entry.isFile() && /\.(png|gif)$/i.test(entry.name)) files.push(fullPath);
  }
  return files;
}

describe('integridad de todos los archivos de Axem Rangers', () => {
  it('limita la selección del jugador a Violet y Orange y reserva los otros Rangers para la IA', () => {
    expect(PLAYER_SELECTABLE_RANGERS).toEqual([
      { id: 'violet', gender: 'female' },
      { id: 'orange', gender: 'male' },
    ]);
    expect(isPlayerSelectableRanger('violet', 'female')).toBe(true);
    expect(isPlayerSelectableRanger('orange', 'male')).toBe(true);
    expect(genderForRanger('violet')).toBe('female');
    expect(isAvailableRangerVariant('violet', 'female')).toBe(true);
    for (const { id, gender } of AI_ONLY_RANGER_VARIANTS) {
      expect(isAvailableRangerVariant(id, gender)).toBe(true);
      expect(isPlayerSelectableRanger(id, gender)).toBe(false);
    }
  });

  it('conserva los tamaños lógicos de respaldo para combate y retratos', () => {
    expect([
      ASSET_STANDARDS.categories.combatTexture.width,
      ASSET_STANDARDS.categories.combatTexture.height,
    ]).toEqual([53, 83]);
    expect([
      ASSET_STANDARDS.categories.menuPortrait.width,
      ASSET_STANDARDS.categories.menuPortrait.height,
    ]).toEqual([104, 150]);
  });

  it('encuentra y decodifica recursivamente cada PNG y GIF subido de los cinco Rangers', async () => {
    let total = 0;
    const byExtension = { png: 0, gif: 0 };

    for (const relativeDirectory of ASSET_STANDARDS.categories.rangerAssets.directories) {
      const directory = absolute(relativeDirectory);
      const files = await collectImageFiles(directory);
      expect(files.length, relativeDirectory).toBeGreaterThan(0);

      for (const filename of files) {
        const details = await stat(filename);
        expect(details.size, filename).toBeGreaterThan(0);

        const isGif = filename.toLowerCase().endsWith('.gif');
        const extension = isGif ? 'gif' : 'png';
        const pipeline = sharp(filename, isGif ? { animated: true, failOn: 'error' } : { failOn: 'error' });
        const metadata = await pipeline.metadata();
        expect(metadata.format, filename).toBe(extension);
        expect(metadata.width, filename).toBeGreaterThan(0);
        expect(metadata.pageHeight ?? metadata.height, filename).toBeGreaterThan(0);

        if (isGif) {
          expect(metadata.pages, filename).toBeGreaterThan(1);
          const delays = Array.isArray(metadata.delay) ? metadata.delay : [metadata.delay];
          expect(delays.length, filename).toBe(metadata.pages);
          expect(delays.every((delay) => Number.isFinite(delay) && delay > 0), filename).toBe(true);
        }

        const decoded = await sharp(
          filename,
          isGif ? { animated: true, failOn: 'error' } : { failOn: 'error' },
        ).ensureAlpha().raw().toBuffer();
        expect(decoded.length, filename).toBeGreaterThan(0);

        byExtension[extension] += 1;
        total += 1;
      }
    }

    expect(total).toBeGreaterThan(100);
    expect(byExtension.png).toBeGreaterThan(0);
    expect(byExtension.gif).toBeGreaterThan(0);
  }, 15000);

  it('incluye los spritesheets principales en las fuentes registradas', async () => {
    for (const relativePath of ASSET_STANDARDS.categories.referenceSheet.files) {
      const filename = absolute(relativePath);
      const metadata = await sharp(filename, { failOn: 'error' }).metadata();
      expect(metadata.format, relativePath).toBe('png');
      expect(metadata.width, relativePath).toBeGreaterThan(0);
      expect(metadata.height, relativePath).toBeGreaterThan(0);
      const decoded = await sharp(filename, { failOn: 'error' }).raw().toBuffer();
      expect(decoded.length, relativePath).toBeGreaterThan(0);
    }
  });
});
