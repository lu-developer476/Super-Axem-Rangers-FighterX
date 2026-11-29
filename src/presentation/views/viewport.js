import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config/gameConfig.js';

const ORIGINAL_TEXT_FACTORY = Symbol('axemOriginalTextFactory');
const MAX_TEXT_TEXTURE_RESOLUTION = 6;

/**
 * Text objects own a separate canvas texture. Match its raster density to the
 * camera zoom so text remains sharp when the logical 480x270 world is rendered
 * into a full-resolution screen canvas.
 */
const getRendererResolution = (scene) => Math.min(
  MAX_TEXT_TEXTURE_RESOLUTION,
  Math.max(1, scene.cameras.main.zoom),
);

const setReadableTextResolution = (text, resolution) => {
  text.setResolution(resolution);
  // Only text textures use linear filtering. Sprite textures stay pixel-perfect.
  text.texture?.setFilter?.(Phaser.Textures.FilterMode.LINEAR);
};

const applyTextResolution = (object, resolution) => {
  if (object instanceof Phaser.GameObjects.Text) {
    setReadableTextResolution(object, resolution);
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
    setReadableTextResolution(text, getRendererResolution(scene));
    return text;
  };
};

const getPhysicalCanvasSize = (scene) => {
  const canvas = scene.scale.canvas;
  const parent = canvas?.parentElement ?? scene.scale.parent;
  const bounds = parent?.getBoundingClientRect?.();
  const cssWidth = bounds?.width || window.innerWidth || GAME_WIDTH;
  const cssHeight = bounds?.height || window.innerHeight || GAME_HEIGHT;
  // Bound DPR to 2 to keep the full-screen framebuffer within a sensible budget.
  const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));

  return {
    width: Math.max(1, Math.round(cssWidth * dpr)),
    height: Math.max(1, Math.round(cssHeight * dpr)),
  };
};

/**
 * Resizes the actual canvas backing store to screen pixels. The camera zoom
 * then maps the original 480x270 game world onto that larger framebuffer.
 * This avoids enlarging a low-resolution canvas with CSS.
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
    const zoom = Math.max(0.01, camera.width / GAME_WIDTH);
    camera.setZoom(zoom);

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
      const boundsWidth = followCamera ? worldWidth : worldWidth + horizontalOffset;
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

  const resizeCanvasToScreen = () => {
    const { width, height } = getPhysicalCanvasSize(scene);
    const { gameSize } = scene.scale;

    if (gameSize.width !== width || gameSize.height !== height) {
      // ScaleManager updates the camera viewport before updateViewport runs.
      scene.scale.resize(width, height);
    } else {
      updateViewport();
    }
  };

  installHighResolutionTextFactory(scene);
  scene.scale.on(Phaser.Scale.Events.RESIZE, updateViewport);
  window.addEventListener('resize', resizeCanvasToScreen);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, updateViewport);
    window.removeEventListener('resize', resizeCanvasToScreen);
  });

  resizeCanvasToScreen();

  return {
    get horizontalOffset() { return horizontalOffset; },
    get verticalOffset() { return verticalOffset; },
    get visibleWorldWidth() { return visibleWorldWidth; },
    get visibleWorldHeight() { return visibleWorldHeight; },
  };
};
