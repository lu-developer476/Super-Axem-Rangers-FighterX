import { describe, expect, it } from 'vitest';
import {
  cinematicPoseGifFor,
  fighterGifFor,
  resultGifFor,
} from './combatGifManifest.js';

describe('GIF auténticos de combate y cinemáticas', () => {
  it('asigna un GIF de battle-pose existente a cada Ranger jugable', () => {
    expect(cinematicPoseGifFor('orange')).toContain('axem-orange-battle-pose.gif');
    expect(cinematicPoseGifFor('white')).toContain('axem-white-battle-pose.gif');
    expect(cinematicPoseGifFor('red')).toContain('axem-red-aura-battle-channelling-pose.gif');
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
