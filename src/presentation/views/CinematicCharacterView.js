import { spriteKeyFor } from '../../infrastructure/assets/assetManifest.js';
import { cinematicPoseGifFor } from '../../infrastructure/assets/combatGifManifest.js';
import { spriteFacingFor } from '../../infrastructure/assets/characterAnimationData.js';
import { shouldFlip } from './orientation.js';

let nextTextureId = 0;

/**
 * Renderiza la pose GIF dentro de una textura canvas de Phaser.
 * Así conserva la animación y respeta el orden de profundidad del escenario.
 */
export class CinematicCharacterView {
  constructor(scene, character, { x, y, facing }) {
    this.scene = scene;
    this.destroyed = false;
    this.ready = false;
    this.textureKey = 'cinematic-character-pose-' + (++nextTextureId);
    this.width = 150;
    this.height = 100;
    this.context = null;
    this.canvasTexture = null;
    this.image = null;
    this.alpha = 1;

    const spriteKey = spriteKeyFor(character.id, character.gender);
    const artwork = scene.textures.get(spriteKey).getSourceImage();
    const scale = this.height / artwork.height;
    const flipX = shouldFlip(facing, spriteFacingFor(character.id, character.gender));
    const baseStyle = (image) => image
      .setOrigin(0.5, 1)
      .setFlipX(flipX)
      .setScrollFactor(0)
      .setDepth(100);

    this.fallback = baseStyle(scene.add.image(x, y, spriteKey).setScale(scale));
    this.animated = null;

    const source = cinematicPoseGifFor(character.id);
    if (source) {
      this.canvasTexture = scene.textures.createCanvas(this.textureKey, this.width, this.height);
      this.context = this.canvasTexture.getContext();
      this.animated = baseStyle(
        scene.add.image(x, y, this.textureKey).setDisplaySize(this.width, this.height),
      ).setVisible(false);

      this.image = document.createElement('img');
      this.image.alt = '';
      this.image.decoding = 'async';
      this.image.onload = () => {
        if (this.destroyed) return;
        this.ready = true;
        this.fallback.setVisible(false);
        this.animated.setAlpha(this.alpha).setVisible(true);
        this.update();
      };
      this.image.onerror = () => {
        if (this.destroyed) return;
        this.ready = false;
        this.animated.setVisible(false);
        this.fallback.setVisible(true);
      };
      this.image.src = source;
    }

    scene.events.once('shutdown', () => this.destroy());
  }

  update() {
    if (!this.ready || this.destroyed || !this.context || !this.image) return;
    this.context.clearRect(0, 0, this.width, this.height);
    this.context.drawImage(this.image, 0, 0, this.width, this.height);
    this.canvasTexture.refresh();
  }

  setAlpha(alpha) {
    this.alpha = alpha;
    this.fallback.setAlpha(alpha);
    this.animated?.setAlpha(alpha);
  }

  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.image) {
      this.image.onload = null;
      this.image.onerror = null;
      this.image.removeAttribute('src');
    }
    this.fallback?.destroy();
    this.animated?.destroy();
    if (this.scene.textures.exists(this.textureKey)) {
      this.scene.textures.remove(this.textureKey);
    }
    this.context = null;
    this.canvasTexture = null;
    this.image = null;
  }
}
