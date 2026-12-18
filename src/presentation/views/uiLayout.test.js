import { describe, expect, it } from 'vitest';
import { contentWidth, getModalFrame, getStackedButtonPositions, insetSize, mapPanelY, MODAL_SIZE, TUTORIAL_MODAL_LAYOUT, UI_SPACING } from './uiLayout.js';

describe('Espaciado compartido de interfaces', () => {
  it('aplica el mismo marco interior a paneles de cualquier tamaño', () => {
    expect(insetSize(330)).toBe(328);
    expect(insetSize(440)).toBe(438);
  });

  it('usa un margen de contenido uniforme y mantiene anchos válidos', () => {
    expect(contentWidth(330)).toBe(318);
    expect(contentWidth(210, UI_SPACING.buttonTextGutter)).toBe(198);
    expect(contentWidth(10, 12)).toBe(0);
  });

  it('usa exactamente las mismas dimensiones y coordenadas para todos los modales', () => {
    const frame = getModalFrame(480, 270);
    expect(MODAL_SIZE).toEqual({ width: 430, height: 214 });
    expect(frame).toEqual({
      x: 240,
      y: 133,
      top: 26,
      bottom: 240,
      width: 430,
      height: 214,
    });
  });

  it('reserva el borde superior e inferior de todo modal', () => {
    expect(UI_SPACING.modalTopInset).toBe(16);
    expect(UI_SPACING.modalBottomInset).toBe(16);
    expect(UI_SPACING.modalFooterReserve).toBe(30);
    expect(UI_SPACING.modalHeaderRuleInset).toBe(32);
  });

  it('mapea títulos y controles al espacio interior sin desbordar', () => {
    expect(mapPanelY(122, 122, 239, 46, 226)).toBe(46);
    expect(mapPanelY(239, 122, 239, 46, 226)).toBe(226);
    expect(mapPanelY(500, 122, 239, 46, 226)).toBe(226);
  });

  it('reserva espacio real entre la última fila del tutorial y el botón Volver', () => {
    const panelTop = 26;
    const panelBottom = 240;
    const targetTop = panelTop + UI_SPACING.modalTopInset;
    const targetBottom = panelBottom - UI_SPACING.modalBottomInset - 9;
    const mapTutorialY = (y) => mapPanelY(
      y,
      TUTORIAL_MODAL_LAYOUT.sourceTop,
      TUTORIAL_MODAL_LAYOUT.sourceBottom,
      targetTop,
      targetBottom,
    );
    const lastRowY = mapTutorialY(TUTORIAL_MODAL_LAYOUT.rowCenters.at(-1));
    const backButtonY = mapTutorialY(TUTORIAL_MODAL_LAYOUT.backButtonY);
    const minimumClearance = (
      TUTORIAL_MODAL_LAYOUT.cardHeight + TUTORIAL_MODAL_LAYOUT.backButtonHeight
    ) / 2;

    expect(backButtonY - lastRowY).toBeGreaterThan(minimumClearance);
  });

  it('apila tres botones debajo de la línea dorada y deja espacios entre ellos', () => {
    const positions = getStackedButtonPositions(3, 104, { buttonHeight: 16 });
    expect(positions).toEqual([120, 146, 172]);
    expect(positions[0] - 8 - 104).toBe(8);
    expect(positions[1] - positions[0] - 16).toBe(10);
    expect(positions[2] - positions[1] - 16).toBe(10);
  });
});
