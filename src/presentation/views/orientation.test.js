import { describe, it, expect } from 'vitest';
import { RANGER_IDS } from '../../domain/rangers/rangerCatalog.js';
import { spriteFacingFor } from '../../infrastructure/assets/characterAnimationData.js';
import { FighterAnimator } from '../animation/FighterAnimator.js';
import { facingFromPositions, shouldFlip } from './orientation.js';

describe('orientación nativa de los Axem Rangers', () => {
  it.each([
    [RANGER_IDS.VIOLET, -1],
    [RANGER_IDS.ORANGE, 1],
    [RANGER_IDS.PINK, -1],
    [RANGER_IDS.WHITE, 1],
    [RANGER_IDS.RED, -1],
  ])('declara la orientación correcta de %s', (rangerId, nativeFacing) => {
    expect(spriteFacingFor(rangerId, 'male')).toBe(nativeFacing);
  });

  it.each([
    [RANGER_IDS.VIOLET, -1],
    [RANGER_IDS.ORANGE, 1],
    [RANGER_IDS.PINK, -1],
    [RANGER_IDS.WHITE, 1],
    [RANGER_IDS.RED, -1],
  ])('%s mira a izquierda y derecha según su facing de juego', (rangerId, nativeFacing) => {
    expect(shouldFlip(nativeFacing, nativeFacing)).toBe(false);
    expect(shouldFlip(-nativeFacing, nativeFacing)).toBe(true);
  });

  it('resuelve la orientación desde las posiciones relativas, no desde el número de jugador', () => {
    expect(facingFromPositions(80, 400, 1)).toBe(1);
    expect(facingFromPositions(400, 80, -1)).toBe(-1);
    expect(facingFromPositions(200, 200, -1)).toBe(-1);
  });

  it('el animador conserva el eje nativo de cada Ranger', () => {
    for (const [rangerId, facing] of [
      [RANGER_IDS.ORANGE, 1],
      [RANGER_IDS.WHITE, 1],
      [RANGER_IDS.RED, -1],
    ]) {
      const animator = new FighterAnimator({}, rangerId, 'male', 'fallback', {});
      expect(animator.spriteFacing).toBe(facing);
    }
  });
});
