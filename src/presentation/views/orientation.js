/**
 * ¿Hay que espejar el sprite? El arte original mira hacia `spriteFacing`
 * (1 = derecha, -1 = izquierda); el personaje debe mirar hacia `facing`.
 * La misma regla se comparte entre combate, cinemática y menú.
 */
export const shouldFlip = (facing, spriteFacing) =>
  Math.sign(facing) !== Math.sign(spriteFacing);

/** Dirección horizontal hacia un objetivo, con fallback si comparten X. */
export const facingFromPositions = (x, targetX, fallback = 1) => {
  const direction = Math.sign(Number(targetX) - Number(x));
  return direction || (Math.sign(fallback) || 1);
};
