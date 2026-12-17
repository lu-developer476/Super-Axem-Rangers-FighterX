import { describe, expect, it } from 'vitest';
import { characterAnimationData } from './characterAnimationData.js';

describe('presentación común de los cinco Axem Rangers', () => {
  it('usa el mismo tamaño lógico y escala de renderizado en todos los personajes', () => {
    const data = Object.values(characterAnimationData);
    expect(data).toHaveLength(5);
    expect(new Set(data.map(({ displayHeight }) => displayHeight)).size).toBe(1);
    expect(new Set(data.map(({ renderScale }) => renderScale)).size).toBe(1);
  });
});
