import { describe, expect, it } from 'vitest';
import { ARENA, getArenaForGroundLine } from './arena.js';

describe('plano de combate dependiente del mapa', () => {
  it('fija ambos luchadores a la línea de suelo definida por el mapa', () => {
    const arena = getArenaForGroundLine(224);
    expect(arena.groundY).toBe(224);
    expect(arena.minY).toBe(224);
    expect(arena.maxY).toBe(224);
  });

  it('mantiene a los luchadores en una línea única aunque el mapa use otro valor', () => {
    const arena = getArenaForGroundLine(176);
    expect(arena.minY).toBe(arena.groundY);
    expect(arena.maxY).toBe(arena.groundY);
  });

  it('limita líneas de suelo fuera del lienzo y usa el suelo estándar para entradas inválidas', () => {
    expect(getArenaForGroundLine(-20).groundY).toBe(96);
    expect(getArenaForGroundLine(900).groundY).toBe(246);
    expect(getArenaForGroundLine(Number.NaN).groundY).toBe(ARENA.groundY);
  });
});
