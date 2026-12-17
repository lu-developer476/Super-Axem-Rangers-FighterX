import { RANGER_IDS } from '../../domain/rangers/rangerCatalog.js';

// Orientación nativa comprobada en los PNG/GIF fuente: Orange y White miran
// a la derecha (+1); Red mira a la izquierda (-1).
const CHARACTER_DATA = Object.freeze({
  spriteFacing: Object.freeze({ male: 1, female: 1 }),
  displayHeight: 83,
});

const RANGER_DATA = Object.freeze({
  [RANGER_IDS.ORANGE]: CHARACTER_DATA,
  [RANGER_IDS.WHITE]: CHARACTER_DATA,
  [RANGER_IDS.RED]: Object.freeze({
    spriteFacing: Object.freeze({ male: -1, female: -1 }),
    displayHeight: 83,
  }),
});

export const characterAnimationData = RANGER_DATA;

export const spriteFacingFor = (rangerId, gender = 'male') =>
  characterAnimationData[rangerId]?.spriteFacing?.[gender] ?? 1;
