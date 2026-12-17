import { RANGER_IDS } from './rangerCatalog.js';

export const PLAYER_SELECTABLE_RANGERS = Object.freeze([
  Object.freeze({ id: RANGER_IDS.VIOLET, gender: 'female' }),
  Object.freeze({ id: RANGER_IDS.ORANGE, gender: 'male' }),
]);

export const AI_ONLY_RANGER_VARIANTS = Object.freeze([
  Object.freeze({ id: RANGER_IDS.PINK, gender: 'male' }),
  Object.freeze({ id: RANGER_IDS.RED, gender: 'male' }),
  Object.freeze({ id: RANGER_IDS.WHITE, gender: 'male' }),
]);

export const AVAILABLE_RANGER_VARIANTS = Object.freeze([
  ...PLAYER_SELECTABLE_RANGERS,
  ...AI_ONLY_RANGER_VARIANTS,
]);

export const isAvailableRangerVariant = (rangerId, gender) =>
  AVAILABLE_RANGER_VARIANTS.some((variant) => variant.id === rangerId && variant.gender === gender);

export const isPlayerSelectableRanger = (rangerId, gender) =>
  PLAYER_SELECTABLE_RANGERS.some((variant) => variant.id === rangerId && variant.gender === gender);

export const isAiOnlyRanger = (rangerId, gender) =>
  AI_ONLY_RANGER_VARIANTS.some((variant) => variant.id === rangerId && variant.gender === gender);

export const genderForRanger = (rangerId) =>
  AVAILABLE_RANGER_VARIANTS.find((variant) => variant.id === rangerId)?.gender ?? null;

export const getCounterpartSelection = (selection) => {
  if (!selection || !isAvailableRangerVariant(selection.id, selection.gender)) {
    throw new Error('La selección de Axem no está disponible.');
  }
  return { ...selection };
};
