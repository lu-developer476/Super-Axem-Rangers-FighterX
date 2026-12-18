import { describe, expect, it } from 'vitest';
import {
  getAuthoredMatchupCount,
  getAuthoredStageDialogueCount,
  getDialogueSpeakerPresentation,
  getPreFightDialogue,
  getResultDialogue,
} from './combatDialogue.js';

const CHARACTERS = ['orange', 'violet', 'red', 'pink', 'white']
  .map((id) => ({ id, gender: id === 'violet' ? 'female' : 'male' }));

const STAGES = [
  'combat-bridge',
  'combat-destroyed-city',
  'combat-highway',
  'combat-lava-crater',
  'combat-lost-city',
  'combat-lost-town',
  'combat-town-exit',
  'caves',
  'practice-zone',
  'sunrise',
];

describe('Diálogos de enfrentamientos Axem', () => {
  it('contiene las 15 combinaciones únicas de las cinco identidades, incluidos los espejos', () => {
    expect(getAuthoredMatchupCount()).toBe(15);
    for (let first = 0; first < CHARACTERS.length; first += 1) {
      for (let second = first; second < CHARACTERS.length; second += 1) {
        const lines = getPreFightDialogue(CHARACTERS[first], CHARACTERS[second], 'combat-bridge', () => 0);
        expect(lines.length).toBe(7);
        expect(new Set(lines.map((line) => line.speaker))).toEqual(new Set(['left', 'right']));
      }
    }
  });

  it('cada enfrentamiento ofrece tres conversaciones distintas', () => {
    for (let first = 0; first < CHARACTERS.length; first += 1) {
      for (let second = first; second < CHARACTERS.length; second += 1) {
        const signatures = new Set();
        for (const value of [0, 0.34, 0.67]) {
          const lines = getPreFightDialogue(CHARACTERS[first], CHARACTERS[second], 'combat-bridge', () => value);
          signatures.add(lines.slice(3).map((line) => line.text).join('|'));
        }
        expect(signatures.size).toBe(3);
      }
    }
  });

  it('mantiene las mismas interacciones al invertir los lados y reasigna correctamente quién habla', () => {
    const forward = getPreFightDialogue(
      { id: 'orange' }, { id: 'white' }, 'combat-highway', () => 0,
    );
    const reverse = getPreFightDialogue(
      { id: 'white' }, { id: 'orange' }, 'combat-highway', () => 0,
    );
    expect(forward.map((line) => line.text)).toEqual(reverse.map((line) => line.text));
    expect(forward.map((line) => line.speaker)).toEqual(
      reverse.map((line) => line.speaker).map((side) => side === 'left' ? 'right' : 'left'),
    );
  });

  it('incluye una conversación contextual distinta para cada mapa de combate y entrenamiento', () => {
    expect(getAuthoredStageDialogueCount()).toBe(STAGES.length);
    for (const stage of STAGES) {
      const lines = getPreFightDialogue({ id: 'pink' }, { id: 'red' }, stage, () => 0);
      expect(lines).toHaveLength(7);
      expect(lines.slice(0, 3).map((line) => line.speaker)).toEqual(['left', 'right', 'left']);
    }
    const bridge = getPreFightDialogue({ id: 'orange' }, { id: 'violet' }, 'combat-bridge', () => 0);
    const lava = getPreFightDialogue({ id: 'orange' }, { id: 'violet' }, 'combat-lava-crater', () => 0);
    expect(bridge.slice(0, 3).map((line) => line.text)).not.toEqual(lava.slice(0, 3).map((line) => line.text));
  });

  it('usa un diálogo de escenario neutral y explícito para mapas nuevos no catalogados', () => {
    const lines = getPreFightDialogue({ id: 'orange' }, { id: 'white' }, 'tileset-future-map', () => 0);
    expect(lines.slice(0, 3).map((line) => line.text)).toEqual([
      'No conozco este terreno y no voy a fingir lo contrario.',
      'Bien. Miralo con atención antes de decidir cómo moverte.',
      'Eso pensaba hacer.',
    ]);
  });

  it('adapta los diálogos de espejo para distinguir al mismo personaje en cada lado', () => {
    expect(getDialogueSpeakerPresentation({ id: 'white' }, 'left', { id: 'white' }).name)
      .toBe('AXEM WHITE · IZQ.');
    expect(getDialogueSpeakerPresentation({ id: 'white' }, 'right', { id: 'white' }).name)
      .toBe('AXEM WHITE · DER.');
    expect(getDialogueSpeakerPresentation({ id: 'red' }, 'left', { id: 'pink' }).name)
      .toBe('AXEM RED');
  });

  it('el resultado cambia con el ganador, reconoce empates y siempre da voz a ambos lados', () => {
    const left = { id: 'orange' };
    const right = { id: 'red' };
    const leftWin = getResultDialogue(left, right, 0, () => 0);
    const rightWin = getResultDialogue(left, right, 1, () => 0);
    const draw = getResultDialogue(left, right, null, () => 0);
    expect(leftWin.map((line) => line.speaker)).toEqual(['left', 'right', 'left']);
    expect(rightWin.map((line) => line.speaker)).toEqual(['left', 'right', 'left']);
    expect(draw.map((line) => line.speaker)).toEqual(['left', 'right']);
  });

  it('cubre también los resultados de las cinco peleas espejo', () => {
    for (const character of CHARACTERS) {
      for (const winner of [0, 1, null]) {
        const lines = getResultDialogue(character, character, winner, () => 0);
        expect(lines.length).toBeGreaterThanOrEqual(2);
        expect(new Set(lines.map((line) => line.speaker))).toEqual(new Set(['left', 'right']));
      }
    }
  });

  it('rechaza combinaciones de personajes sin guion, en vez de mostrar frases genéricas', () => {
    expect(() => getPreFightDialogue({ id: 'green' }, { id: 'orange' }, 'bridge', () => 0))
      .toThrow(/No hay diálogos escritos/);
  });
});
