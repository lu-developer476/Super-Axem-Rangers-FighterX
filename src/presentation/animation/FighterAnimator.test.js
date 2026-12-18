import { describe, expect, it, vi } from 'vitest';
import { FighterAnimator } from './FighterAnimator.js';
import { fighterGifFor, resultGifFor } from '../../infrastructure/assets/combatGifManifest.js';

function createAnimator() {
  const sprite = {
    stop: vi.fn(),
    setOrigin: vi.fn(),
    setTexture: vi.fn(),
    setVisible: vi.fn(),
  };
  const animations = { exists: vi.fn(() => true) };
  return {
    animator: new FighterAnimator(sprite, 'orange', 'male', null, animations),
    sprite,
    animations,
  };
}

const fighter = (state, extra = {}) => ({
  id: 'orange',
  state,
  stateTimeMs: 50,
  elapsedMs: 50,
  position: { z: 0 },
  attackComboIndex: 1,
  transformed: false,
  ...extra,
});

describe('FighterAnimator con GIF originales', () => {
  it('selecciona el GIF correspondiente a cada estado sin recurrir a sprites PNG', () => {
    const { animator, sprite } = createAnimator();
    const states = [
      ['idle', 'idle'],
      ['walk', 'run'],
      ['dash', 'dash'],
      ['attack', 'attack-01'],
      ['special-attack', 'charge'],
      ['block', 'block'],
      ['hurt', 'hit'],
      ['teleport', 'teleport'],
    ];

    for (const [state, action] of states) {
      animator.update(fighter(state));
      expect(animator.currentGif).toBe(fighterGifFor('orange', action, false));
    }

    expect(sprite.setVisible).toHaveBeenCalledWith(true);
    expect(sprite.setTexture).toHaveBeenLastCalledWith('ranger-male-orange');
    expect(sprite.stop).toHaveBeenCalled();
  });

  it('usa el GIF específico de derrota', () => {
    const { animator } = createAnimator();
    animator.update(fighter('idle'));
    animator.showDefeated();
    expect(animator.currentGif).toBe(resultGifFor('orange', 'defeated'));
  });

  it('fuerza el GIF de victoria y vuelve a seleccionar el GIF de reposo', () => {
    const { animator } = createAnimator();
    animator.update(fighter('idle'));
    animator.showVictory();
    expect(animator.currentGif).toBe(resultGifFor('orange', 'victory'));

    animator.clearForcedState();
    animator.update(fighter('idle'));
    expect(animator.currentGif).toBe(fighterGifFor('orange', 'idle', false));
  });

  it('selecciona la variante transformada cuando está disponible', () => {
    const { animator } = createAnimator();
    animator.update(fighter('idle', { transformed: true }));
    expect(animator.currentGif).toBe(fighterGifFor('orange', 'idle', true));
  });
});
