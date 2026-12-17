import { describe, expect, it } from 'vitest';
import {
  COMBAT_ANIMATION_TIMINGS,
  combatAnimationTimingFor,
  combatAnimationTypeFor,
} from './combatAnimationTiming.js';

describe('duración normalizada de animaciones de combate', () => {
  it('agrupa ataques de combo y acciones especiales bajo una duración compartida', () => {
    expect(combatAnimationTypeFor('attack-01')).toBe('attack');
    expect(combatAnimationTypeFor('attack-02')).toBe('attack');
    expect(combatAnimationTypeFor('attack-03')).toBe('attack');
    expect(combatAnimationTimingFor('attack-01')).toEqual(COMBAT_ANIMATION_TIMINGS.attack);
    expect(combatAnimationTimingFor('attack-03')).toEqual(COMBAT_ANIMATION_TIMINGS.attack);
    expect(combatAnimationTimingFor('canon-attack')).toEqual(COMBAT_ANIMATION_TIMINGS['special-attack']);
  });

  it('mantiene duraciones diferentes para acciones con dinámicas distintas', () => {
    expect(COMBAT_ANIMATION_TIMINGS.idle.loop).toBe(true);
    expect(COMBAT_ANIMATION_TIMINGS.run.loop).toBe(true);
    expect(COMBAT_ANIMATION_TIMINGS.block.loop).toBe(true);
    expect(COMBAT_ANIMATION_TIMINGS.teleport.durationMs).toBeLessThan(
      COMBAT_ANIMATION_TIMINGS['special-attack'].durationMs,
    );
    expect(COMBAT_ANIMATION_TIMINGS.dash.durationMs).toBeLessThan(
      COMBAT_ANIMATION_TIMINGS.attack.durationMs,
    );
  });

  it('usa una duración de tipo para cada acción solicitada', () => {
    for (const action of [
      'idle', 'jump', 'run', 'dash', 'battle-pose', 'attack',
      'block', 'teleport', 'canon-attack', 'charge', 'hurt', 'defeated',
    ]) {
      expect(combatAnimationTimingFor(action).durationMs, action).toBeGreaterThan(0);
    }
  });
});
