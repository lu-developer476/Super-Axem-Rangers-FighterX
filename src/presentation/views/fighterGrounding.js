/**
 * Calcula las anclas visuales desde un único punto de apoyo en el plano del mapa.
 * El personaje puede elevarse con Z; la sombra permanece proyectada en el suelo.
 */
export function fighterVisualAnchors(fighter, pose = {}, hasGround = true) {
  const position = fighter?.position ?? {};
  const facing = fighter?.facing === -1 ? -1 : 1;
  const groundX = Number(position.x) || 0;
  const groundY = Number(position.y) || 0;
  const altitude = Math.max(0, Number(position.z) || 0);
  const poseX = Number(pose?.x) || 0;
  const poseY = Number(pose?.y) || 0;
  const anchorX = Math.round(groundX + poseX * facing);
  const shadowY = Math.round(groundY);

  return {
    character: {
      x: anchorX,
      y: Math.round(shadowY - altitude + poseY),
    },
    shadow: {
      x: anchorX,
      y: shadowY,
      visible: hasGround !== false,
    },
  };
}
