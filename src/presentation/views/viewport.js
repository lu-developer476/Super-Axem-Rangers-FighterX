import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config/gameConfig.js';

/**
 * Llena el viewport con el canvas y conserva la composición lógica 480×270.
 * El ancho extra se reparte a ambos lados para que el contenido quede centrado.
 * Los objetos fijados a pantalla se desplazan por separado porque ignoran scrollX.
 */
export const configureGameViewport = (scene, {
  worldWidth = null,
  followCamera = false,
} = {}) => {
  const camera = scene.cameras.main;
  const fixedObjectBaseX = new WeakMap();
  let horizontalOffset = 0;
  let visibleWorldWidth = GAME_WIDTH;

  const updateViewport = () => {
    const zoom = Math.max(0.01, scene.scale.height / GAME_HEIGHT);
    camera.setZoom(zoom);

    visibleWorldWidth = camera.width / zoom;
    const nextOffset = Math.max(0, (visibleWorldWidth - GAME_WIDTH) / 2);

    for (const child of scene.children.list) {
      if (child.scrollFactorX !== 0) continue;

      if (!fixedObjectBaseX.has(child)) {
        fixedObjectBaseX.set(child, child.x);
      }
      child.x = fixedObjectBaseX.get(child) + nextOffset;
    }

    horizontalOffset = nextOffset;

    if (worldWidth !== null) {
      const boundsLeft = followCamera ? 0 : -horizontalOffset;
      const boundsWidth = followCamera
        ? worldWidth
        : worldWidth + horizontalOffset;
      camera.setBounds(boundsLeft, 0, boundsWidth, GAME_HEIGHT);
    }

    if (!followCamera) {
      camera.setScroll(-horizontalOffset, camera.scrollY);
    }
  };

  scene.scale.on(Phaser.Scale.Events.RESIZE, updateViewport);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, updateViewport);
  });
  updateViewport();

  return {
    get horizontalOffset() { return horizontalOffset; },
    get visibleWorldWidth() { return visibleWorldWidth; },
  };
};
