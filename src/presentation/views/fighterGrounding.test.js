import { describe, expect, it } from 'vitest';
import { fighterVisualAnchors } from './fighterGrounding.js';

describe('anclas visuales del luchador y su sombra', () => {
  it('alinea exactamente los pies con la sombra cuando el luchador está en el suelo', () => {
    const anchors = fighterVisualAnchors({
      position: { x: 120.4, y: 206.2, z: 0 },
      facing: 1,
    });

    expect(anchors.character).toEqual({ x: 120, y: 206 });
    expect(anchors.shadow).toEqual({ x: 120, y: 206, visible: true });
  });

  it('mantiene el mismo eje X y eleva solo al personaje durante el vuelo', () => {
    const anchors = fighterVisualAnchors({
      position: { x: 318, y: 194, z: 48 },
      facing: -1,
    }, { x: 6, y: -2 });

    expect(anchors.character).toEqual({ x: 318, y: 146 });
    expect(anchors.shadow).toEqual({ x: 318, y: 194, visible: true });
  });

  it('ignora los desplazamientos de pose para impedir que la animación se separe de su sombra', () => {
    const anchors = fighterVisualAnchors({
      position: { x: 318, y: 194, z: 0 },
      facing: -1,
    }, { x: 25, y: -14 });

    expect(anchors.character).toEqual({ x: 318, y: 194 });
    expect(anchors.shadow).toEqual({ x: 318, y: 194, visible: true });
  });

  it('oculta la sombra en escenarios aéreos sin alterar el ancla del personaje', () => {
    const anchors = fighterVisualAnchors({
      position: { x: 240, y: 170, z: 0 },
      facing: 1,
    }, {}, false);

    expect(anchors.character).toEqual({ x: 240, y: 170 });
    expect(anchors.shadow).toEqual({ x: 240, y: 170, visible: false });
  });
});
