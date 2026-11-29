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
  // Alta densidad de píxeles sin alterar el mundo lógico ni el tamaño de cámara.
  resolution: typeof window !== 'undefined'
    ? Math.max(
      1,
      window.devicePixelRatio || 1,
      window.innerWidth / GAME_WIDTH,
      window.innerHeight / GAME_HEIGHT,
    )
    : 1,
  pixelArt: true,
  antialias: false,
  antialiasGL: false,
  roundPixels: true,
  dom: { createContainer: true },
  scale: {
    // NONE evita duplicar el escalado: el CSS adapta el canvas y la cámara conserva 480×270.
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  scene: scenes,
});
