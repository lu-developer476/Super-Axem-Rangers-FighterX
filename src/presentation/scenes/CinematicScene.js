import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../../config/gameConfig.js';
import { contentWidth, insetSize } from '../views/uiLayout.js';
import { DEFAULT_STAGE_ID, getStage } from '../../infrastructure/assets/stageAssetManifest.js';
import { StageView } from '../views/StageView.js';
import { spriteKeyFor } from '../../infrastructure/assets/assetManifest.js';
import { cinematicPoseGifFor } from '../../infrastructure/assets/combatGifManifest.js';
import { GifOverlay } from '../views/GifOverlay.js';
import { isAvailableRangerVariant } from '../../domain/rangers/rangerVariants.js';
import { spriteFacingFor } from '../../infrastructure/assets/characterAnimationData.js';
import { shouldFlip } from '../views/orientation.js';
import { playStageMusic } from '../../infrastructure/audio/GameMusic.js';
import { getDialogueSpeakerPresentation, getPreFightDialogue } from '../../infrastructure/assets/combatDialogue.js';
import { configureGameViewport } from '../views/viewport.js';

/** Introducción breve del escenario: diálogo entre los dos rangers antes del combate. */
export class CinematicScene extends Phaser.Scene {
  constructor() {
    super('CinematicScene');
    this.lineIndex = 0;
    this.transitioning = false;
    this.matchSetup = {};
  }

  init(data = {}) {
    this.stageId = data.stageId ?? DEFAULT_STAGE_ID;
    this.stage = getStage(this.stageId);
    this.matchSetup = {
      ...(data.matchSetup ?? {}),
      characters: [...(data.matchSetup?.characters ?? [])],
    };
    this.lineIndex = 0;
    this.transitioning = false;
  }

  /** Cada personaje usa una sola pose animada durante la presentación. */
  #createCharacterSprite(x, character, facing, groundY) {
    const key = spriteKeyFor(character.id, character.gender);
    const artwork = this.textures.get(key).getSourceImage();
    const scale = 100 / artwork.height;
    const flipX = shouldFlip(facing, spriteFacingFor(character.id, character.gender));
    const sprite = this.add.image(x, groundY, key)
      .setOrigin(0.5, 1)
      .setScale(scale)
      .setFlipX(flipX)
      .setScrollFactor(0)
      .setDepth(100);
    const pose = new GifOverlay(this, { width: 150, height: 100, depth: 101 });
    pose.setSource(cinematicPoseGifFor(character.id));
    if (cinematicPoseGifFor(character.id)) sprite.setVisible(false);
    pose.dom.setScrollFactor(0);
    pose.sync({ x, y: groundY, scale: 1, alpha: 1, flipX, depth: 101, visible: true });
    return { sprite, pose };
  }

  create() {
    playStageMusic(this, this.stage.id);
    this.stageView = new StageView(this, this.stage.id, {
      cinematic: true,
      backgroundColor: this.matchSetup.trainingBackgroundColor ?? null,
    });

    const [leftSelection, rightSelection] = this.matchSetup.characters;
    const normalizeCharacter = (selection) => {
      if (
        !selection ||
        typeof selection.id !== 'string' ||
        !isAvailableRangerVariant(selection.id, selection.gender)
      ) {
        throw new Error('La cinemática requiere las dos variantes canónicas de Axem.');
      }
      return { id: selection.id, gender: selection.gender };
    };
    const left = normalizeCharacter(leftSelection);
    const right = normalizeCharacter(rightSelection);

    this.leftCharacter = left;
    this.rightCharacter = right;
    this.dialogueLines = getPreFightDialogue(left, right, this.stage.id);
    // Los luchadores quedan anclados al suelo real del mapa y a los extremos
    // visibles del lienzo. El diálogo se superpone en el centro, no ocupa toda
    // la pantalla ni desplaza a los personajes.
    const cinematicGroundY = this.stageView.arena.groundY;
    const edgeInset = 64;
    const leftVisual = this.#createCharacterSprite(
      edgeInset, left, 1, cinematicGroundY,
    );
    const rightVisual = this.#createCharacterSprite(
      GAME_WIDTH - edgeInset, right, -1, cinematicGroundY,
    );
    this.leftSprite = leftVisual.sprite;
    this.rightSprite = rightVisual.sprite;
    this.leftPose = leftVisual.pose;
    this.rightPose = rightVisual.pose;

    const dialoguePanel = Object.freeze({
      x: GAME_WIDTH / 2,
      y: GAME_HEIGHT - 53,
      width: 292,
      height: 92,
    });
    const panelLeft = dialoguePanel.x - dialoguePanel.width / 2;
    const panelRight = dialoguePanel.x + dialoguePanel.width / 2;
    const panelTop = dialoguePanel.y - dialoguePanel.height / 2;
    const panelBottom = dialoguePanel.y + dialoguePanel.height / 2;
    const dialogueContentWidth = contentWidth(dialoguePanel.width, 16);
    const dialogueTextLeft = panelLeft + 8;

    this.add.rectangle(
      dialoguePanel.x,
      dialoguePanel.y,
      dialoguePanel.width,
      dialoguePanel.height,
      0x100d1e,
      0.94,
    )
      .setStrokeStyle(1, 0x9277a8, 0.98)
      .setScrollFactor(0)
      .setDepth(1000);
    this.add.rectangle(
      dialoguePanel.x,
      dialoguePanel.y,
      insetSize(dialoguePanel.width),
      insetSize(dialoguePanel.height),
      0x000000,
      0,
    )
      .setStrokeStyle(1, 0x4b385c, 0.76)
      .setScrollFactor(0)
      .setDepth(1001);
    this.add.rectangle(
      dialoguePanel.x,
      panelTop + 11,
      dialoguePanel.width - 20,
      2,
      0xe2b978,
      0.92,
    )
      .setScrollFactor(0)
      .setDepth(1002);

    this.stageTitle = this.add.text(GAME_WIDTH / 2, 25, this.stage.name.toUpperCase(), {
      fontFamily: 'Arial, sans-serif',
      fontSize: '12px',
      color: '#fff0c9',
      stroke: '#171126',
      strokeThickness: 3,
      align: 'center',
      wordWrap: { width: GAME_WIDTH - 48, useAdvancedWrap: true },
      maxLines: 2,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1003);

    if (this.stage.location) {
      this.location = this.add.text(GAME_WIDTH / 2, 43, this.stage.location.toUpperCase(), {
        fontFamily: 'Arial, sans-serif',
        fontSize: '8px',
        color: '#e1d8ea',
        letterSpacing: 1,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(1003);
    }

    if (this.stage.tagline) {
      this.tagline = this.add.text(GAME_WIDTH / 2, 57, this.stage.tagline, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '8px',
        color: '#e1d8ea',
        align: 'center',
        wordWrap: { width: GAME_WIDTH - 48, useAdvancedWrap: true },
        maxLines: 2,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(1003);
    }

    this.speaker = this.add.text(dialogueTextLeft, panelTop + 17, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '10px',
      color: '#d9a9ff',
    }).setScrollFactor(0).setDepth(1003);

    this.dialogue = this.add.text(dialogueTextLeft, panelTop + 32, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#f1ecdf',
      lineSpacing: 2,
      wordWrap: { width: dialogueContentWidth, useAdvancedWrap: true },
      maxLines: 3,
    }).setScrollFactor(0).setDepth(1003);

    this.progress = this.add.text(panelRight - 8, panelTop + 17, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '8px',
      color: '#c1b4d4',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(1003);

    this.prompt = this.add.text(
      dialoguePanel.x,
      panelBottom - 10,
      'ENTER / ESPACIO: CONTINUAR    ·    ESC: OMITIR',
      {
        fontFamily: 'Arial, sans-serif',
        fontSize: '8px',
        color: '#fff0c9',
        stroke: '#0d0b16',
        strokeThickness: 2,
      },
    ).setOrigin(0.5).setScrollFactor(0).setDepth(1003);
    this.keys = this.input.keyboard.addKeys({
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      escape: Phaser.Input.Keyboard.KeyCodes.ESC,
    });
    this.input.on('pointerdown', () => this.#advance());
    this.#showLine();
    this.viewportLayout = configureGameViewport(this, { worldWidth: 640 });
    this.cameras.main.fadeIn(180, 0, 0, 0);
  }

  update(time) {
    this.stageView.update(time, 0);
    this.prompt.setAlpha(0.65 + (Math.sin(time / 230) + 1) * 0.17);

    if (Phaser.Input.Keyboard.JustDown(this.keys.escape)) {
      this.#startMatch();
      return;
    }
    if (
      Phaser.Input.Keyboard.JustDown(this.keys.enter) ||
      Phaser.Input.Keyboard.JustDown(this.keys.space)
    ) {
      this.#advance();
    }
  }

  #showLine() {
    const line = this.dialogueLines[this.lineIndex];
    const speakingLeft = line.speaker === 'left';
    const character = speakingLeft ? this.leftCharacter : this.rightCharacter;
    const opponent = speakingLeft ? this.rightCharacter : this.leftCharacter;
    const speaker = getDialogueSpeakerPresentation(
      character,
      line.speaker,
      opponent,
    );
    this.speaker.setText(speaker.name).setColor(speaker.color);
    this.dialogue.setText(line.text).setAlpha(0);
    this.progress.setText(String(this.lineIndex + 1).padStart(2, '0') + ' / ' + this.dialogueLines.length);
    this.leftSprite.setAlpha(speakingLeft ? 1 : 0.62);
    this.rightSprite.setAlpha(speakingLeft ? 0.62 : 1);
    this.leftPose.dom.setAlpha(speakingLeft ? 1 : 0.62);
    this.rightPose.dom.setAlpha(speakingLeft ? 0.62 : 1);

    this.tweens.add({
      targets: this.dialogue,
      alpha: 1,
      duration: 180,
      ease: 'Sine.easeOut',
    });
  }

  #advance() {
    if (this.transitioning) return;
    this.lineIndex += 1;
    if (this.lineIndex >= this.dialogueLines.length) {
      this.#startMatch();
      return;
    }
    this.#showLine();
  }

  #startMatch() {
    if (this.transitioning) return;
    this.transitioning = true;
    this.scene.start('FightScene', {
      stageId: this.stage.id,
      matchSetup: this.matchSetup,
    });
  }
}
