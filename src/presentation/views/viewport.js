import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config/gameConfig.js';

const ORIGINAL_TEXT_FACTORY = Symbol('axemOriginalTextFactory');

const MAX_TEXT_TEXTURE_RESOLUTION = 4;

/**
 * Phaser Text uses a separate canvas texture per object. Its resolution must
 * follow the CSS display scale (not ScaleManager.baseSize, which stays 480×270
 * in Scale.NONE) so small UI glyphs are not enlarged from a 1x bitmap.
 */
const getRendererResolution = (scene) => {
  const canvas = scene.scale.canvas;
  const logicalWidth = Math.max(1, scene.scale.gameSize.width);
  const cssWidth = canvas?.getBoundingClientRect?.().width || canvas?.clientWidth || logicalWidth;
  const displayScale = cssWidth / logicalWidth;
  const deviceScale = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

  return Math.min(
    MAX_TEXT_TEXTURE_RESOLUTION,
    Math.max(1, displayScale, deviceScale),
  );
};

const setReadableTextResolution = (text, resolution) => {
  text.setResolution(resolution);

  // The text texture is sampled down into the logical canvas. Linear filtering
  // preserves the extra antialiased edge detail; sprites keep nearest-neighbor.
  text.texture?.setFilter?.(Phaser.Textures.FilterMode.LINEAR);
};

const applyTextResolution = (object, resolution) => {
  if (object instanceof Phaser.GameObjects.Text) {
    setReadableTextResolution(object, resolution);
    return;
  }

  // Text objects can be nested inside Containers (menus, HUD and pause panels).
  if (Array.isArray(object.list)) {
    object.list.forEach((child) => applyTextResolution(child, resolution));
  }
};

const installHighResolutionTextFactory = (scene) => {
  if (scene.add[ORIGINAL_TEXT_FACTORY]) return;

  const originalFactory = scene.add.text;
  scene.add[ORIGINAL_TEXT_FACTORY] = originalFactory;

  scene.add.text = function (...args) {
    const text = originalFactory.apply(this, args);
    setReadableTextResolution(text, getRendererResolution(scene));
    return text;
  };
};

/**
 * Adapta la composición 480×270 al canvas completo sin deformar el pixel art.
 * El zoom se calcula por el ancho: las 480 unidades del juego siempre ocupan
 * todo el canvas. La altura sobrante o recortada se distribuye simétricamente.
 * Los objetos fijados a cámara se compensan porque ignoran el desplazamiento.
 */
export const configureGameViewport = (scene, {
  worldWidth = null,
  followCamera = false,
} = {}) => {
  const camera = scene.cameras.main;
  const fixedObjectBasePosition = new WeakMap();
  let horizontalOffset = 0;
  let verticalOffset = 0;
  let visibleWorldWidth = GAME_WIDTH;
  let visibleWorldHeight = GAME_HEIGHT;

  const updateViewport = () => {
    // RESIZE hace que camera.width / height correspondan al tamaño real del canvas.
    // Escalar por altura recortaba los laterales en ventanas más angostas que 16:9.
    const zoom = Math.max(0.01, camera.width / GAME_WIDTH);
    camera.setZoom(zoom);

    // Los objetos creados antes del viewport (HUD y cinemática) también
    // deben regenerar sus texturas al nivel real de píxeles del renderer.
    const textResolution = getRendererResolution(scene);
    scene.children.list.forEach((child) => applyTextResolution(child, textResolution));

    visibleWorldWidth = camera.width / zoom;
    visibleWorldHeight = camera.height / zoom;
    const nextHorizontalOffset = Math.max(0, (visibleWorldWidth - GAME_WIDTH) / 2);
    const nextVerticalOffset = (visibleWorldHeight - GAME_HEIGHT) / 2;

    for (const child of scene.children.list) {
      const isFixedX = child.scrollFactorX === 0;
      const isFixedY = child.scrollFactorY === 0;
      if (!isFixedX && !isFixedY) continue;

      if (!fixedObjectBasePosition.has(child)) {
        fixedObjectBasePosition.set(child, { x: child.x, y: child.y });
      }
      const basePosition = fixedObjectBasePosition.get(child);

      if (isFixedX) child.x = basePosition.x + nextHorizontalOffset;
      if (isFixedY) child.y = basePosition.y + nextVerticalOffset;
    }

    horizontalOffset = nextHorizontalOffset;
    verticalOffset = nextVerticalOffset;

    if (worldWidth !== null) {
      const boundsLeft = followCamera ? 0 : -horizontalOffset;
      const boundsWidth = followCamera
        ? worldWidth
        : worldWidth + horizontalOffset;
      camera.setBounds(
        boundsLeft,
        -verticalOffset,
        boundsWidth,
        Math.max(1, visibleWorldHeight),
      );
    }

    camera.setScroll(
      followCamera ? camera.scrollX : -horizontalOffset,
      -verticalOffset,
    );
  };

  installHighResolutionTextFactory(scene);
  scene.scale.on(Phaser.Scale.Events.RESIZE, updateViewport);
  if (typeof window !== 'undefined') window.addEventListener('resize', updateViewport);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, updateViewport);
    if (typeof window !== 'undefined') window.removeEventListener('resize', updateViewport);
  });
  updateViewport();

  return {
    get horizontalOffset() { return horizontalOffset; },
    get verticalOffset() { return verticalOffset; },
    get visibleWorldWidth() { return visibleWorldWidth; },
    get visibleWorldHeight() { return visibleWorldHeight; },
  };
};
