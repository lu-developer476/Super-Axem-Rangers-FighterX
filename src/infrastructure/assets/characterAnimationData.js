import { RANGER_IDS } from '../../domain/rangers/rangerCatalog.js';

// Un único estándar de tamaño para los cinco Rangers. La orientación nativa
// depende del GIF fuente: Violet, Pink y Red miran a la izquierda; Orange y
// White miran a la derecha. FighterView aplica el espejo según el facing real.
const DISPLAY_HEIGHT = 104;
const RENDER_SCALE = 0.92;
const characterData = (facing = 1) => Object.freeze({
  spriteFacing: Object.freeze({ male: facing, female: facing }),
  displayHeight: DISPLAY_HEIGHT,
  renderScale: RENDER_SCALE,
});

const RANGER_DATA = Object.freeze({
  [RANGER_IDS.VIOLET]: characterData(-1),
  [RANGER_IDS.ORANGE]: characterData(1),
  [RANGER_IDS.PINK]: characterData(-1),
  [RANGER_IDS.WHITE]: characterData(1),
  [RANGER_IDS.RED]: characterData(-1),
});

export const characterAnimationData = RANGER_DATA;

export const spriteFacingFor = (rangerId, gender = 'male') =>
  characterAnimationData[rangerId]?.spriteFacing?.[gender] ?? 1;
