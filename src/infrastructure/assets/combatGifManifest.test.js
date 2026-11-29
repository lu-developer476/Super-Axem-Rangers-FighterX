import { describe, expect, it } from 'vitest';
import {
  cinematicPoseGifFor,
  fighterGifFor,
  resultGifFor,
} from './combatGifManifest.js';

describe('Reglas de GIF de combate y cinemáticas', () => {
  it('mantiene idle.gif durante las cinemáticas de todos los Axem', () => {
    for (const rangerId of ['orange', 'white', 'red']) {
      expect(cinematicPoseGifFor(rangerId)).toBe(fighterGifFor(rangerId, 'idle'));
    }
  });

  it('usa idle.gif cuando no hay un GIF específico para una acción', () => {
    expect(fighterGifFor('orange', 'unavailable-action')).toBe(fighterGifFor('orange', 'idle'));
  });

  it('usa ko.gif cuando se gana la partida', () => {
    expect(resultGifFor('orange', 'victory')).toContain('axem-orange-ko.gif');
    expect(resultGifFor('red', 'victory')).toContain('axem-red-channelling-ko.gif');
  });

  it('usa defeated.gif cuando se pierde la partida y no confunde KO con derrota', () => {
    expect(resultGifFor('red', 'defeated')).toContain('axem-red-defeated.gif');
    expect(resultGifFor('orange', 'defeated')).toBeNull();
  });
});
