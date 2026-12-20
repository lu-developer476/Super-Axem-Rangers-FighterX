import { describe, expect, it, vi, afterEach } from 'vitest';
import { GifOverlay } from './GifOverlay.js';

describe('GifOverlay: orientación sin alterar la transformación de Phaser', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('aplica el espejo al contenido interno y conserva el transform del nodo raíz', () => {
    const elements = [];
    const createElement = (tag) => {
      const element = {
        tagName: tag,
        style: {},
        children: [],
        appendChild(child) { this.children.push(child); },
        removeAttribute: vi.fn(),
      };
      elements.push(element);
      return element;
    };
    vi.stubGlobal('document', { createElement });

    const scene = {
      add: {
        dom: (_x, _y, root) => ({
          setOrigin() { return this; },
          setDepth() { return this; },
          setVisible() { return this; },
          setPosition(x, y) {
            root.style.transform = 'translate3d(' + x + 'px, ' + y + 'px, 0px)';
            return this;
          },
          setScale(scale) {
            root.style.transform += ' scale(' + scale + ')';
            return this;
          },
          setAlpha() { return this; },
          destroy() {},
        }),
      },
    };

    const overlay = new GifOverlay(scene);
    overlay.sync({ x: 140, y: 210, scale: 0.8, flipX: true, visible: true });

    expect(overlay.container.style.transform).toBe('translate3d(140px, 210px, 0px) scale(0.8)');
    expect(overlay.content.style.transform).toBe('scaleX(-1)');
    expect(overlay.content.children[0].style.transform).toBeUndefined();

    overlay.sync({ x: 140, y: 210, scale: 0.8, flipX: false, visible: true });
    expect(overlay.content.style.transform).toBe('none');
    overlay.destroy();
  });
});
