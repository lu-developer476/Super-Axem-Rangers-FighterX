import { describe, expect, it } from 'vitest';
import {
  AVAILABLE_RANGER_VARIANTS,
  PLAYER_SELECTABLE_RANGERS,
  AI_ONLY_RANGER_VARIANTS,
  genderForRanger,
  getAiOpponentVariantsForPlayer,
  isAvailableRangerVariant,
  isPlayerSelectableRanger,
  isValidPlayerVsAiMatchup,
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

  it('ofrece al jugador un espejo de su Axem como cuarta opción de rival IA', () => {
    expect(getAiOpponentVariantsForPlayer({ id: 'orange', gender: 'male' })).toEqual([
      { id: 'pink', gender: 'male' },
      { id: 'red', gender: 'male' },
      { id: 'white', gender: 'male' },
      { id: 'orange', gender: 'male' },
    ]);
    expect(getAiOpponentVariantsForPlayer({ id: 'violet', gender: 'female' }).at(-1))
      .toEqual({ id: 'violet', gender: 'female' });
    expect(isValidPlayerVsAiMatchup(
      { id: 'orange', gender: 'male' },
      { id: 'orange', gender: 'male' },
    )).toBe(true);
    expect(isValidPlayerVsAiMatchup(
      { id: 'violet', gender: 'female' },
      { id: 'red', gender: 'male' },
    )).toBe(true);
    expect(isValidPlayerVsAiMatchup(
      { id: 'orange', gender: 'male' },
      { id: 'violet', gender: 'female' },
    )).toBe(false);
    expect(() => getAiOpponentVariantsForPlayer({ id: 'white', gender: 'male' }))
      .toThrow('El jugador debe elegir Orange o Violet para configurar al rival.');
  });

  it('reserva Pink, Red y White exclusivamente para la IA, con espejo del jugador como única excepción', () => {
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
