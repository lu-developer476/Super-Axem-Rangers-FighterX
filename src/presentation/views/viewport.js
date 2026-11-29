import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config/gameConfig.js';

const ORIGINAL_TEXT_FACTORY = Symbol('axemOriginalTextFactory');
const MAX_TEXT_TEXTURE_RESOLUTION = 4;

/**
 * Text objects are rasterized into their own canvas textures. In Scale.NONE
 * the game buffer stays logical-size, so use the visible CSS scale to render
 * glyphs with extra edge detail before they are composited into that buffer.
 */
const getTextResolution = (scene) => {
  const canvas = scene.scale.canvas;
  const bounds = canvas?.getBoundingClientRect?.();
  const cssWidth = bounds?.width || canvas?.clientWidth || GAME_WIDTH;
  const cssHeight = bounds?.height || canvas?.clientHeight || GAME_HEIGHT;
  const displayScale = Math.max(cssWidth / GAME_WIDTH, cssHeight / GAME_HEIGHT);
  const deviceScale = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

  return Math.min(
    MAX_TEXT_TEXTURE_RESOLUTION,
    Math.max(1, displayScale, deviceScale),
  );
};

const setReadableTextResolution = (text, resolution) => {
  text.setResolution(resolution);
  // Use smooth downsampling for glyph edges only; sprite textures remain NEAREST.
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
    setReadableTextResolution(text, getTextResolution(scene));
    return text;
  };
};

/**
 * Adapta la composición lógica 480×270 al canvas CSS completo.
 * Las posiciones de la escena y el zoom de cámara permanecen en coordenadas
 * lógicas; solo se aumenta la calidad con la que se rasteriza cada texto.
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

    const textResolution = getTextResolution(scene);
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

  const handleResize = () => updateViewport();

  installHighResolutionTextFactory(scene);
  scene.scale.on(Phaser.Scale.Events.RESIZE, updateViewport);
  window.addEventListener('resize', handleResize);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, updateViewport);
    window.removeEventListener('resize', handleResize);
  });
  updateViewport();

  return {
    get horizontalOffset() { return horizontalOffset; },
    get verticalOffset() { return verticalOffset; },
    get visibleWorldWidth() { return visibleWorldWidth; },
    get visibleWorldHeight() { return visibleWorldHeight; },
  };
};
