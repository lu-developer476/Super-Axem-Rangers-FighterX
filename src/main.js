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
  // Textures de Phaser se rasterizan al crear cada Text object: cargar primero
  // la fuente evita que queden guardadas texturas hechas con el fallback.
  try {
    if (document.fonts?.load) {
      await document.fonts.load('12px "Monsterrat"');
      await document.fonts.ready;
    }
  } catch (error) {
    console.warn('No se pudo cargar Monsterrat; se utilizará la fuente de respaldo.', error);
  }

  new Phaser.Game(createGameConfig([PreloadScene, MenuScene, CinematicScene, FightScene, HaxeMinigameScene]));
};

void startGame();
