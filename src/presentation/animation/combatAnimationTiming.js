/**
 * Duraciones normalizadas de combate, en milisegundos.
 * Cada secuencia llega a su último cuadro dentro de este tiempo, aunque los
 * GIF originales tengan distinta cantidad de cuadros o demoras internas.
 */
export const COMBAT_ANIMATION_TIMINGS = Object.freeze({
  idle: Object.freeze({ durationMs: 1200, loop: true }),
  run: Object.freeze({ durationMs: 640, loop: true }),
  levitate: Object.freeze({ durationMs: 960, loop: true }),
  dash: Object.freeze({ durationMs: 180, loop: false }),
  dodge: Object.freeze({ durationMs: 320, loop: false }),
  jump: Object.freeze({ durationMs: 210, loop: false }),
  block: Object.freeze({ durationMs: 900, loop: true }),
  charge: Object.freeze({ durationMs: 900, loop: true }),
  attack: Object.freeze({ durationMs: 420, loop: false }),
  'special-attack': Object.freeze({ durationMs: 820, loop: false }),
  teleport: Object.freeze({ durationMs: 280, loop: false }),
  hit: Object.freeze({ durationMs: 180, loop: false }),
  hurt: Object.freeze({ durationMs: 320, loop: false }),
  'block-hit': Object.freeze({ durationMs: 180, loop: false }),
  'battle-pose': Object.freeze({ durationMs: 850, loop: false }),
  victory: Object.freeze({ durationMs: 850, loop: false }),
  defeated: Object.freeze({ durationMs: 700, loop: false }),
  ko: Object.freeze({ durationMs: 700, loop: false }),
});

export function combatAnimationTypeFor(action = 'idle', state = '') {
  const value = String(action || state || 'idle').toLowerCase();
  if (value.startsWith('attack-') || value === 'attack') return 'attack';
  if (value === 'battle-pose' || value === 'victory') return 'battle-pose';
  if (value === 'special-attack' || value === 'canon-attack' || value === 'canon-dash') return 'special-attack';
  if (value === 'block-hit') return 'block-hit';
  if (value === 'block' || value === 'guard') return 'block';
  if (value === 'walk' || value === 'run') return 'run';
  if (value === 'charge' || value === 'charge-ki') return 'charge';
  if (value === 'levitate') return 'levitate';
  if (value === 'dodge' || value === 'roll') return 'dodge';
  if (value === 'land' || value === 'jump') return 'jump';
  if (value === 'teleport') return 'teleport';
  if (value === 'hit') return 'hit';
  if (value === 'hurt' || value === 'hurt-combo' || value === 'recovery') return 'hurt';
  if (value === 'defeated') return 'defeated';
  if (value === 'ko') return 'ko';
  if (value === 'dash') return 'dash';
  return 'idle';
}

export function combatAnimationTimingFor(action, state = '') {
  return COMBAT_ANIMATION_TIMINGS[combatAnimationTypeFor(action, state)];
}
