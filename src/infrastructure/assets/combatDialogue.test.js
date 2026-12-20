import { describe, expect, it } from 'vitest';
import { STAGES as AVAILABLE_STAGES } from './stageAssetManifest.js';
import {
  getAuthoredMatchupCount,
  getAuthoredStageDialogueCount,
  getDialogueSpeakerPresentation,
  getPreFightDialogue,
  getResultDialogue,
} from './combatDialogue.js';

const CHARACTERS = ['orange', 'violet', 'red', 'pink', 'white']
  .map((id) => ({ id, gender: id === 'violet' ? 'female' : 'male' }));

describe('Diálogos de enfrentamientos Axem', () => {
  it('contiene las 25 combinaciones dirigidas de las cinco identidades, incluidos los espejos', () => {
    expect(getAuthoredMatchupCount()).toBe(25);
    for (let first = 0; first < CHARACTERS.length; first += 1) {
      for (let second = 0; second < CHARACTERS.length; second += 1) {
        const lines = getPreFightDialogue(CHARACTERS[first], CHARACTERS[second], 'combat-bridge', () => 0);
        expect(lines.length).toBe(7);
        expect(new Set(lines.map((line) => line.speaker))).toEqual(new Set(['left', 'right']));
      }
    }
  });

  it('cada uno de los 25 enfrentamientos ofrece tres conversaciones distintas', () => {
    for (let first = 0; first < CHARACTERS.length; first += 1) {
      for (let second = 0; second < CHARACTERS.length; second += 1) {
        const signatures = new Set();
        for (const value of [0, 0.34, 0.67]) {
          const lines = getPreFightDialogue(CHARACTERS[first], CHARACTERS[second], 'combat-bridge', () => value);
          signatures.add(lines.slice(3).map((line) => line.text).join('|'));
        }
        expect(signatures.size).toBe(3);
      }
    }
  });

  it('no recicla la misma conversación entre parejas distintas', () => {
    const scripts = new Set();
    for (let first = 0; first < CHARACTERS.length; first += 1) {
      for (let second = 0; second < CHARACTERS.length; second += 1) {
        for (const value of [0, 0.34, 0.67]) {
          const lines = getPreFightDialogue(
            CHARACTERS[first], CHARACTERS[second], 'practice-zone', () => value,
          );
          scripts.add(lines.slice(3).map((line) => line.text).join('|'));
        }
      }
    }
    expect(scripts.size).toBe(75);
  });

  it('escribe diálogos distintos para cada orientación del mismo cruce', () => {
    const forward = getPreFightDialogue(
      { id: 'orange' }, { id: 'white' }, 'combat-highway', () => 0,
    );
    const reverse = getPreFightDialogue(
      { id: 'white' }, { id: 'orange' }, 'combat-highway', () => 0,
    );
    expect(forward.slice(3).map((line) => line.text))
      .not.toEqual(reverse.slice(3).map((line) => line.text));
    expect(forward.slice(3).map((line) => line.speaker))
      .toEqual(['left', 'right', 'left', 'right']);
    expect(reverse.slice(3).map((line) => line.speaker))
      .toEqual(['left', 'right', 'left', 'right']);

    const forwardResult = getResultDialogue({ id: 'orange' }, { id: 'white' }, 0, () => 0);
    const reverseResult = getResultDialogue({ id: 'white' }, { id: 'orange' }, 0, () => 0);
    expect(forwardResult.map((line) => line.text))
      .not.toEqual(reverseResult.map((line) => line.text));
  });

  it('incluye una conversación contextual distinta para cada escenario descubierto por el proyecto', () => {
    expect(AVAILABLE_STAGES.length).toBeGreaterThan(0);
    expect(getAuthoredStageDialogueCount()).toBe(AVAILABLE_STAGES.length);
    const uniqueStageScripts = new Set();

    for (const stage of AVAILABLE_STAGES) {
      const lines = getPreFightDialogue({ id: 'pink' }, { id: 'red' }, stage.id, () => 0);
      expect(lines).toHaveLength(7);
      expect(lines.slice(0, 3).map((line) => line.speaker)).toEqual(['left', 'right', 'left']);
      uniqueStageScripts.add(lines.slice(0, 3).map((line) => line.text).join('|'));
    }

    expect(uniqueStageScripts.size).toBe(AVAILABLE_STAGES.length);
  });

  it('rechaza escenarios nuevos hasta que tengan una conversación propia', () => {
    expect(() => getPreFightDialogue(
      { id: 'orange' }, { id: 'white' }, 'tileset-future-map', () => 0,
    )).toThrow('Falta una conversación escrita para el escenario "tileset-future-map".');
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
    expect(rightWin.map((line) => line.speaker)).toEqual(['right', 'left', 'right']);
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

  it('usa hechos concretos de los Axem y del entorno, no frases intercambiables', () => {
    const redPink = getPreFightDialogue({ id: 'red' }, { id: 'pink' }, 'combat-lava-crater', () => 0);
    const script = redPink.map((line) => line.text).join(' ');
    expect(script).toContain('sexta Star Piece');
    expect(script).toContain('cura');
    expect(script).toContain('lava');

    const whiteViolet = getPreFightDialogue({ id: 'white' }, { id: 'violet' }, 'caves', () => 0);
    const aerialSword = whiteViolet.map((line) => line.text).join(' ');
    expect(aerialSword).toContain('espada');
    expect(aerialSword).toContain('levitación');
    expect(aerialSword).toContain('hielo');
  });

  it('rechaza combinaciones de personajes sin guion, en vez de mostrar frases genéricas', () => {
    expect(() => getPreFightDialogue({ id: 'green' }, { id: 'orange' }, 'bridge', () => 0))
      .toThrow(/No hay diálogos escritos/);
  });
});
