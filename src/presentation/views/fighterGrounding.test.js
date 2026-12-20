import { describe, expect, it } from 'vitest';
import { fighterVisualAnchors } from './fighterGrounding.js';

describe('anclas visuales del luchador y su sombra', () => {
  it('mantiene los pies sobre la misma coordenada que la sombra cuando está apoyado', () => {
    const anchors = fighterVisualAnchors({
      position: { x: 120.4, y: 206.2, z: 0 },
      facing: 1,
    });

    expect(anchors.character).toEqual({ x: 120, y: 206 });
    expect(anchors.shadow).toEqual({ x: 120, y: 206, visible: true });
  });

  it('proyecta la sombra debajo del luchador en vuelo y conserva el mismo eje horizontal', () => {
    const anchors = fighterVisualAnchors({
      position: { x: 318, y: 194, z: 48 },
      facing: -1,
    }, { x: 6, y: -2 });

    expect(anchors.character).toEqual({ x: 312, y: 144 });
    expect(anchors.shadow).toEqual({ x: 312, y: 194, visible: true });
  });

  it('oculta la sombra en escenarios aéreos sin alterar el ancla del personaje', () => {
    const anchors = fighterVisualAnchors({
      position: { x: 240, y: 170, z: 0 },
      facing: 1,
    }, {}, false);

    expect(anchors.character).toEqual({ x: 240, y: 170 });
    expect(anchors.shadow.visible).toBe(false);
  });
});
