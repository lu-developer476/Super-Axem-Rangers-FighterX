import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const AURA_FILES = [
  'art/source/combat/audio/effects/aura.mp3',
  'art/source/combat/audio/effects/super-saiyan-aura.mp3',
];

const MPEG_BITRATES = Object.freeze({
  '1-1': [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, 0],
  '1-2': [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384, 0],
  '1-3': [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0],
  '2-1': [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256, 0],
  '2-2': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0],
  '2-3': [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0],
});

function readId3Tag(bytes) {
  if (bytes.length < 10 || bytes.toString('ascii', 0, 3) !== 'ID3') {
    throw new Error('Falta una cabecera ID3 válida.');
  }
  const sizeBytes = [...bytes.subarray(6, 10)];
  if (sizeBytes.some((value) => value & 0x80)) {
    throw new Error('El tamaño ID3 no usa el formato syncsafe válido.');
  }
  const tagSize = (sizeBytes[0] << 21) | (sizeBytes[1] << 14) | (sizeBytes[2] << 7) | sizeBytes[3];
  const footerSize = bytes[5] & 0x10 ? 10 : 0;
  const audioOffset = 10 + tagSize + footerSize;
  if (audioOffset >= bytes.length) {
    throw new Error('La etiqueta ID3 supera el tamaño del archivo.');
  }
  return { audioOffset, majorVersion: bytes[3], tagSize };
}

function parseMpegFrame(bytes, offset) {
  if (offset + 4 > bytes.length) return null;
  const header = bytes.readUInt32BE(offset);
  if ((header >>> 21) !== 0x7ff) return null;

  const versionBits = (header >>> 19) & 0x03;
  const layerBits = (header >>> 17) & 0x03;
  const bitrateIndex = (header >>> 12) & 0x0f;
  const sampleRateIndex = (header >>> 10) & 0x03;
  const padding = (header >>> 9) & 0x01;
  if (versionBits === 0x01 || layerBits === 0 || bitrateIndex === 0 ||
      bitrateIndex === 0x0f || sampleRateIndex === 0x03) return null;

  const isMpeg1 = versionBits === 0x03;
  const layer = 4 - layerBits;
  const tableKey = (isMpeg1 ? '1-' : '2-') + layer;
  const bitrateKbps = MPEG_BITRATES[tableKey]?.[bitrateIndex];
  const baseSampleRate = [44100, 48000, 32000][sampleRateIndex];
  const sampleRateHz = baseSampleRate / (versionBits === 0x03 ? 1 : versionBits === 0x02 ? 2 : 4);
  if (!bitrateKbps || !sampleRateHz) return null;

  const frameLength = layer === 1
    ? Math.floor((12 * bitrateKbps * 1000) / sampleRateHz + padding) * 4
    : Math.floor(((layer === 3 && !isMpeg1 ? 72 : 144) * bitrateKbps * 1000) / sampleRateHz) + padding;
  if (frameLength < 24 || offset + frameLength > bytes.length) return null;

  return { frameLength, bitrateKbps, sampleRateHz, layer, versionBits };
}

function inspectMp3(bytes) {
  const id3 = readId3Tag(bytes);
  const scanLimit = Math.min(bytes.length - 4, id3.audioOffset + 8192);

  for (let firstOffset = id3.audioOffset; firstOffset < scanLimit; firstOffset += 1) {
    const firstFrame = parseMpegFrame(bytes, firstOffset);
    if (!firstFrame) continue;

    let offset = firstOffset;
    let contiguousFrames = 0;
    while (true) {
      const frame = parseMpegFrame(bytes, offset);
      if (!frame) break;
      contiguousFrames += 1;
      offset += frame.frameLength;
    }

    if (contiguousFrames >= 3) {
      return { ...id3, firstOffset, contiguousFrames, firstFrame };
    }
  }

  throw new Error('No se encontraron al menos tres cuadros MPEG consecutivos válidos.');
}

describe('Audio MP3 de las auras', () => {
  for (const relativePath of AURA_FILES) {
    it('valida la cabecera y los cuadros MPEG de ' + path.basename(relativePath), async () => {
      const bytes = await fs.readFile(path.join(ROOT, relativePath));
      expect(bytes.length).toBeGreaterThan(128);

      const inspected = inspectMp3(bytes);
      expect(inspected.majorVersion).toBeGreaterThanOrEqual(2);
      expect(inspected.majorVersion).toBeLessThanOrEqual(4);
      expect(inspected.contiguousFrames).toBeGreaterThan(10);
      expect(inspected.firstFrame.bitrateKbps).toBeGreaterThan(0);
      expect(inspected.firstFrame.sampleRateHz).toBeGreaterThan(0);
    });
  }
});
