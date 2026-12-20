/**
 * Calcula un único punto de apoyo para el luchador y su sombra.
 * La animación nunca desplaza el punto de contacto con el suelo: solo Z
 * eleva al personaje, mientras la sombra permanece proyectada en el mismo X/Y.
 */
export function fighterVisualAnchors(fighter, _pose = {}, hasGround = true) {
  const position = fighter?.position ?? {};
  const groundX = Number(position.x) || 0;
  const groundY = Number(position.y) || 0;
  const altitude = Math.max(0, Number(position.z) || 0);
  const anchorX = Math.round(groundX);
  const shadowY = Math.round(groundY);

  return {
    character: {
      x: anchorX,
      y: Math.round(shadowY - altitude),
    },
    shadow: {
      x: anchorX,
      y: shadowY,
      visible: hasGround !== false,
    },
  };
}
