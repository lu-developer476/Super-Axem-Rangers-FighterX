import { describe, expect, it } from 'vitest';
import { ARENA, getArenaForGroundLine } from './arena.js';

describe('plano de combate dependiente del mapa', () => {
  it('mantiene el rango de profundidad y mueve el suelo al punto indicado', () => {
    const arena = getArenaForGroundLine(224);
    expect(arena.groundY).toBe(224);
    expect(arena.maxY).toBe(224);
    expect(arena.maxY - arena.minY).toBe(ARENA.maxY - ARENA.minY);
  });

  it('limita líneas de suelo fuera del lienzo y usa el suelo estándar para entradas inválidas', () => {
    expect(getArenaForGroundLine(-20).groundY).toBe(96);
    expect(getArenaForGroundLine(900).groundY).toBe(246);
    expect(getArenaForGroundLine(Number.NaN).groundY).toBe(ARENA.groundY);
  });
});
