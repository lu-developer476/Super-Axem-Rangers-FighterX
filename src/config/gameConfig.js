import Phaser from 'phaser';

/** Resolución lógica 480×270; Phaser expande el canvas al área visible completa. */
export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;

export const createGameConfig = (scenes) => ({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#000000',
  // Mantiene una sola resolución lógica y evita un segundo reescalado.
  resolution: 1,
  pixelArt: true,
  antialias: false,
  antialiasGL: false,
  roundPixels: true,
  dom: { createContainer: true },
  scale: {
    // El canvas se redimensiona al contenedor completo; las escenas conservan
    // la escala visual de 480×270 mediante el zoom de su cámara.
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  scene: scenes,
});
