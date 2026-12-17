import { describe, expect, it } from 'vitest';
import {
  AVAILABLE_RANGER_VARIANTS,
  PLAYER_SELECTABLE_RANGERS,
  AI_ONLY_RANGER_VARIANTS,
  genderForRanger,
  isAvailableRangerVariant,
  isPlayerSelectableRanger,
} from './rangerVariants.js';

describe('disponibilidad de Axem Rangers', () => {
  it('permite al jugador únicamente Violet y Orange', () => {
    expect(PLAYER_SELECTABLE_RANGERS).toEqual([
      { id: 'violet', gender: 'female' },
      { id: 'orange', gender: 'male' },
    ]);
    expect(isPlayerSelectableRanger('violet', 'female')).toBe(true);
    expect(isPlayerSelectableRanger('orange', 'male')).toBe(true);
    for (const id of ['pink', 'red', 'white']) {
      expect(isPlayerSelectableRanger(id, 'male')).toBe(false);
    }
  });

  it('reserva Pink, Red y White exclusivamente para la IA', () => {
    expect(AI_ONLY_RANGER_VARIANTS).toEqual([
      { id: 'pink', gender: 'male' },
      { id: 'red', gender: 'male' },
      { id: 'white', gender: 'male' },
    ]);
    expect(AVAILABLE_RANGER_VARIANTS).toHaveLength(5);
    expect(genderForRanger('violet')).toBe('female');
    expect(genderForRanger('pink')).toBe('male');
    expect(isAvailableRangerVariant('pink', 'male')).toBe(true);
  });
});
