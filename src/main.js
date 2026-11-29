import Phaser from 'phaser';
import { createGameConfig } from './config/gameConfig.js';
import { PreloadScene } from './presentation/scenes/PreloadScene.js';
import { MenuScene } from './presentation/scenes/MenuScene.js';
import { CinematicScene } from './presentation/scenes/CinematicScene.js';
import { FightScene } from './presentation/scenes/FightScene.js';
import { HaxeMinigameScene } from './presentation/scenes/HaxeMinigameScene.js';
import faviconUrl from '../art/source/favicon.gif?url';

const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.type = 'image/gif';
favicon.href = faviconUrl;
document.head.appendChild(favicon);

const startGame = async () => {
  // Phaser rasteriza sus textos en canvas: esperar a la fuente evita capturar el fallback.
  try {
    if (document.fonts?.load) {
      await document.fonts.load('8px "Press Start 2P"');
      await document.fonts.ready;
    }
  } catch {
    // El juego sigue siendo utilizable con monospace si la fuente remota no está disponible.
  }

  new Phaser.Game(createGameConfig([PreloadScene, MenuScene, CinematicScene, FightScene, HaxeMinigameScene]));
};

void startGame();
