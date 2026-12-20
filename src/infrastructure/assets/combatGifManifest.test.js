import { describe, expect, it } from 'vitest';
import {
  cinematicPoseGifFor,
  fighterGifFor,
  resultGifFor,
} from './combatGifManifest.js';

describe('GIF auténticos de combate y cinemáticas', () => {
  it('usa poses apoyadas para el reposo y reserva los GIF flotantes para la levitación real', () => {
    for (const rangerId of ['orange', 'white', 'red', 'pink', 'violet']) {
      expect(cinematicPoseGifFor(rangerId)).toBe(fighterGifFor(rangerId, 'idle'));
    }
    expect(fighterGifFor('pink', 'idle')).toContain('axem-pink-battle-pose.gif');
    expect(fighterGifFor('violet', 'idle')).toContain('axem-violet-battle-pose.gif');
    expect(fighterGifFor('pink', 'run')).toContain('axem-pink-battle-pose.gif');
    expect(fighterGifFor('violet', 'run')).toContain('axem-violet-battle-pose.gif');
    expect(fighterGifFor('pink', 'levitate')).toContain('axem-pink-idle.gif');
    expect(fighterGifFor('violet', 'levitate')).toContain('axem-violet-idle.gif');
  });

  it('mantiene el GIF de levitación específico de Red', () => {
    expect(fighterGifFor('red', 'levitate')).toContain('axem-red-levitate.gif');
  });

  it('selecciona GIF de movimiento para cada personaje y sus estados', () => {
    for (const rangerId of ['orange', 'white', 'red']) {
      expect(fighterGifFor(rangerId, 'idle')).toContain('.gif');
      expect(fighterGifFor(rangerId, 'run')).toContain('.gif');
      expect(fighterGifFor(rangerId, 'dash')).toContain('.gif');
      expect(fighterGifFor(rangerId, 'attack-01')).toContain('.gif');
      expect(fighterGifFor(rangerId, 'hit')).toContain('.gif');
    }
  });

  it('prefiere los GIF de Super cuando la variante tiene animación propia', () => {
    expect(fighterGifFor('white', 'run', true)).toContain('super-white-run.gif');
    expect(fighterGifFor('red', 'run', true)).toContain('super-red-run.gif');
    // Orange solo tiene artwork Super; sus movimientos reutilizan sus GIF base.
    expect(fighterGifFor('orange', 'run', true)).toContain('axem-orange-run.gif');
  });

  it('usa animaciones de victoria y derrota que existen en los recursos fuente', () => {
    expect(resultGifFor('orange', 'victory')).toContain('axem-orange-battle-pose.gif');
    expect(resultGifFor('orange', 'defeated')).toContain('axem-orange-defeated.gif');
    expect(resultGifFor('red', 'victory')).toContain('axem-red-aura-channelling-ko.gif');
    expect(resultGifFor('red', 'defeated')).toContain('axem-red-defeated.gif');
    expect(resultGifFor('white', 'defeated')).toBeNull();
  });

  it('usa el GIF de reposo cuando la acción no tiene variante específica', () => {
    expect(fighterGifFor('orange', 'unknown-action')).toBe(fighterGifFor('orange', 'idle'));
  });
});
