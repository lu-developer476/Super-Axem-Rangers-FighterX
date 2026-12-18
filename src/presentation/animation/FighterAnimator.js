import { spriteFacingFor } from '../../infrastructure/assets/characterAnimationData.js';
import { spriteKeyFor } from '../../infrastructure/assets/assetManifest.js';
import { fighterGifFor, resultGifFor } from '../../infrastructure/assets/combatGifManifest.js';
import { GifOverlay } from '../views/GifOverlay.js';
import { flashOnlyPose } from './proceduralPoses.js';

function actionFor(state, fighter) {
  if (state === 'victory') return 'victory';
  if (state === 'defeated') return 'defeated';
  if (state === 'recovery') return 'hurt';
  if (state === 'idle' || state === 'walk') {
    return fighter.isLevitating || (fighter.position.z ?? 0) > 0 ? 'levitate' : state === 'idle' ? 'idle' : 'run';
  }
  if (state === 'attack') return 'attack-' + String(fighter.attackComboIndex || 1).padStart(2, '0');
  if (state === 'hurt') return fighter.isInHitCombo ? 'hurt' : 'hit';
  if (state === 'block-hit') return 'hit';
  if (state === 'charge-ki') return 'charge';
  return ({
    dash: 'dash',
    dodge: 'dodge',
    block: 'block',
    'special-attack': fighter.id === 'orange' ? 'charge' : 'special-attack',
    land: 'jump',
    teleport: 'teleport',
    ko: 'ko',
  })[state] ?? 'idle';
}

/** Renderiza exclusivamente los GIF originales de animación de cada Axem. */
export class FighterAnimator {
  constructor(sprite, rangerId, gender, fallbackTexture, animations, scene = null) {
    this.sprite = sprite;
    this.rangerId = rangerId;
    this.gender = gender;
    this.fallbackTexture = fallbackTexture ?? spriteKeyFor(rangerId, gender);
    this.animations = animations;
    this.scene = scene ?? sprite.scene ?? null;
    this.overlay = this.scene ? new GifOverlay(this.scene, { width: 150, height: 100, depth: 101 }) : null;
    if (this.overlay) {
      this.overlay.onReady = () => {
        this.sprite.setVisible?.(false);
      };
      this.overlay.onError = () => this.sprite.setVisible?.(false);
    }
    this.state = null;
    this.forcedState = null;
    this.lastFighter = null;
    this.currentGif = null;
    this.currentAction = 'idle';
  }

  get spriteFacing() {
    return spriteFacingFor(this.rangerId, this.gender);
  }

  get frameHeight() {
    return 100;
  }

  update(fighter, deltaMs = 0) {
    this.lastFighter = fighter;
    const visualState = this.forcedState ?? fighter.state;
    const action = actionFor(visualState, fighter);
    const signature = [visualState, action, fighter.transformed ? 'super' : 'base', fighter.attackComboIndex].join(':');
    if (signature !== this.state) this.#enter(visualState, fighter, action);
    return flashOnlyPose(visualState, this.forcedState ? fighter.elapsedMs : fighter.stateTimeMs);
  }

  syncGif({ x, y, scale, alpha, flipX, depth, visible = true }) {
    if (!this.overlay) return;
    this.overlay.sync({ x, y, scale, alpha, flipX, depth, visible: visible && Boolean(this.currentGif) });
  }

  showVictory() {
    this.forcedState = 'victory';
    if (this.lastFighter) this.#enter('victory', this.lastFighter, 'victory');
  }

  showDefeated() {
    this.forcedState = 'defeated';
    if (this.lastFighter) this.#enter('defeated', this.lastFighter, 'defeated');
  }

  showRecovery() {
    this.forcedState = 'recovery';
    if (this.lastFighter) this.#enter('recovery', this.lastFighter, 'hurt');
  }

  clearForcedState() {
    if (!this.forcedState) return;
    this.forcedState = null;
    this.state = null;
    this.currentGif = null;
    this.overlay?.setSource(null);
    this.sprite.setVisible?.(Boolean(this.fallbackTexture));
    this.sprite.stop();
  }

  destroy() {
    this.overlay?.destroy();
  }

  #enter(state, fighter, action) {
    this.state = [state, action, fighter.transformed ? 'super' : 'base', fighter.attackComboIndex].join(':');
    this.currentAction = state === 'special-attack' ? 'special-attack' : action;
    this.sprite.stop();
    const fallbackTexture = spriteKeyFor(this.rangerId, this.gender, fighter.transformed) ?? this.fallbackTexture;
    if (fallbackTexture) this.sprite.setTexture?.(fallbackTexture);
    this.sprite.setVisible?.(Boolean(fallbackTexture));
    this.sprite.setOrigin(0.5, 1);

    let source = null;
    if (state === 'victory' || state === 'ko') {
      source = resultGifFor(this.rangerId, 'victory')
        ?? fighterGifFor(this.rangerId, 'idle', fighter.transformed);
    } else if (state === 'defeated') {
      source = resultGifFor(this.rangerId, 'defeated')
        ?? fighterGifFor(this.rangerId, 'hurt', fighter.transformed);
    } else {
      source = fighterGifFor(this.rangerId, action, fighter.transformed);
    }
    source ??= fighterGifFor(this.rangerId, 'idle', fighter.transformed);

    this.currentGif = source;
    if (this.overlay) {
      // El GIF original reemplaza al arte estático únicamente cuando está listo.
      this.overlay.setSource(source);
      if (source && this.overlay.ready) this.sprite.setVisible?.(false);
      return;
    }
    this.sprite.setVisible?.(Boolean(this.fallbackTexture));
  }
}
