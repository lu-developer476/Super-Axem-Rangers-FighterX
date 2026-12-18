import { spriteFacingFor } from '../../infrastructure/assets/characterAnimationData.js';
import { maleAnimationKey, spriteKeyFor } from '../../infrastructure/assets/assetManifest.js';
import { fighterGifFor, resultGifFor } from '../../infrastructure/assets/combatGifManifest.js';
import { GifOverlay } from '../views/GifOverlay.js';
import { flashOnlyPose } from './proceduralPoses.js';
import { COMBAT_FRAME_SEQUENCES } from '../../generated/combatAnimationFrames.js';
import { combatAnimationTimingFor } from './combatAnimationTiming.js';

const LEGACY_ACTION_BY_STATE = Object.freeze({
  idle: 'idle',
  walk: 'run',
  dash: 'dash',
  dodge: 'roll',
  block: 'guard',
  'block-hit': 'hurt-combo',
  attack: 'attack',
  'special-attack': 'charge',
  'charge-ki': 'charge',
  hurt: 'hurt-combo',
  land: 'jump',
  teleport: 'teleport',
  victory: 'ko',
  defeated: 'defeated',
  ko: 'ko',
});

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

/** Selecciona GIFs auténticos de cada Axem y conserva el sprite como fallback. */
export class FighterAnimator {
  constructor(sprite, rangerId, gender, fallbackTexture, animations, scene = null) {
    this.sprite = sprite;
    this.rangerId = rangerId;
    this.gender = gender;
    this.fallbackTexture = fallbackTexture;
    this.animations = animations;
    this.scene = scene ?? sprite.scene ?? null;
    this.overlay = this.scene ? new GifOverlay(this.scene, { width: 150, height: 100, depth: 101 }) : null;
    if (this.overlay) {
      this.overlay.onReady = () => {
        if (this.currentGif && this.overlay.ready) this.sprite.setVisible?.(false);
      };
      this.overlay.onError = () => this.sprite.setVisible?.(true);
    }
    this.state = null;
    this.forcedState = null;
    this.lastFighter = null;
    this.currentGif = null;
    this.currentAction = 'idle';
    this.animationSequence = null;
    this.animationElapsedMs = 0;
  }

  get spriteFacing() {
    return spriteFacingFor(this.rangerId, this.gender);
  }

  get frameHeight() {
    return this.animationSequence?.frameHeight ?? 100;
  }

  update(fighter, deltaMs = 0) {
    this.lastFighter = fighter;
    const visualState = this.forcedState ?? fighter.state;
    const action = actionFor(visualState, fighter);
    const signature = [visualState, action, fighter.transformed ? 'super' : 'base', fighter.attackComboIndex].join(':');
    if (signature !== this.state) this.#enter(visualState, fighter, action);
    else this.animationElapsedMs += Math.max(0, Number(deltaMs) || 0);
    this.#updateSequenceFrame();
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
    this.animationSequence = null;
    this.animationElapsedMs = 0;
    this.overlay?.setSource(null);
    this.sprite.setVisible?.(true);
    this.sprite.stop();
  }

  destroy() {
    this.overlay?.destroy();
  }

  #updateSequenceFrame() {
    if (!this.overlay || !this.animationSequence) return;
    const elapsed = this.animationElapsedMs;
    const timing = combatAnimationTimingFor(this.currentAction, this.state);
    const progress = timing.loop
      ? (elapsed % timing.durationMs) / timing.durationMs
      : Math.min(1, elapsed / timing.durationMs);
    const frame = timing.loop
      ? Math.floor(progress * this.animationSequence.frameCount)
      : Math.min(
        this.animationSequence.frameCount - 1,
        Math.floor(progress * this.animationSequence.frameCount),
      );
    this.overlay.setFrame(frame);
  }

  #enter(state, fighter, action) {
    this.state = [state, action, fighter.transformed ? 'super' : 'base', fighter.attackComboIndex].join(':');
    this.currentAction = state === 'special-attack' ? 'special-attack' : action;
    this.animationElapsedMs = 0;
    this.animationSequence = null;
    this.sprite.stop();
    this.sprite.setVisible?.(true);
    const transformedTexture = spriteKeyFor(this.rangerId, this.gender, fighter.transformed);
    this.sprite.setTexture(transformedTexture || this.fallbackTexture);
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
    this.animationSequence = source ? (COMBAT_FRAME_SEQUENCES.get(source) ?? null) : null;
    if (this.overlay) {
      if (this.animationSequence) {
        this.overlay.setSequence(this.animationSequence);
        this.overlay.setFrame(0);
      } else {
        this.overlay.setSource(source);
      }
      if (source && this.overlay.ready) this.sprite.setVisible?.(false);
      if (source) return;
    }
    if (!this.overlay && source) {
      // Legacy tests/adapters without a Phaser scene still exercise animation keys.
      const hasDedicatedResult = (state === 'victory' || state === 'defeated')
        && Boolean(resultGifFor(this.rangerId, state));
      const legacyAction = state === 'defeated' && !hasDedicatedResult
        ? 'hurt'
        : LEGACY_ACTION_BY_STATE[state] ?? action;
      const key = maleAnimationKey(this.rangerId, legacyAction);
      if (this.animations?.exists?.(key)) this.sprite.play(key, true);
      return;
    }
    const key = maleAnimationKey(this.rangerId, LEGACY_ACTION_BY_STATE[state] ?? action);
    if (this.animations?.exists?.(key)) this.sprite.play(key, true);
  }
}
