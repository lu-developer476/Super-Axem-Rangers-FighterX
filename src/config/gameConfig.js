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
  // El canvas usa el tamaño real del contenedor; la cámara conserva el mundo lógico.
  resolution: 1,
  pixelArt: true,
  antialias: false,
  antialiasGL: false,
  roundPixels: true,
  dom: { createContainer: true },
  scale: {
    // RESIZE expone el tamaño real del canvas; la cámara conserva el mundo lógico 480×270.
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  scene: scenes,
});
