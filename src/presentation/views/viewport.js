import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config/gameConfig.js';

const ORIGINAL_TEXT_FACTORY = Symbol('axemOriginalTextFactory');

const applyTextResolution = (object, resolution) => {
  if (object instanceof Phaser.GameObjects.Text) {
    object.setResolution(resolution);
    return;
  }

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
    text.setResolution(Math.max(1, scene.cameras.main.zoom));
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

    // El texto se rasteriza a la misma escala que la salida, no a 480×270.
    const textResolution = Math.max(1, zoom);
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
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, updateViewport);
  });
  updateViewport();

  return {
    get horizontalOffset() { return horizontalOffset; },
    get verticalOffset() { return verticalOffset; },
    get visibleWorldWidth() { return visibleWorldWidth; },
    get visibleWorldHeight() { return visibleWorldHeight; },
  };
};
