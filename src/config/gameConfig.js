import Phaser from 'phaser';

/** Resolución lógica fija; el CSS adapta el canvas al viewport completo. */
export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 270;

export const createGameConfig = (scenes) => ({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: '#000000',
  // Phaser conserva el lienzo lógico; index.html controla su tamaño visible.
  resolution: 1,
  pixelArt: true,
  antialias: false,
  antialiasGL: false,
  roundPixels: true,
  dom: { createContainer: true },
  scale: {
    // Evita que RESIZE altere el viewport de cámara mientras CSS estira el canvas.
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  scene: scenes,
});
