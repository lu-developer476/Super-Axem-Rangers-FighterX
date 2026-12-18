/**
 * Espaciado único para los paneles y el contenido interactivo del juego.
 * Los títulos y controles se calculan dentro de límites interiores compartidos.
 */
export const UI_SPACING = Object.freeze({
  panelFrame: 1,
  contentGutter: 6,
  buttonTextGutter: 6,
  footerGutter: 2,
  modalTopInset: 16,
  modalBottomInset: 16,
  modalFooterReserve: 30,
  modalHeaderRuleInset: 32,
  menuButtonHeaderGap: 8,
  menuButtonRowGap: 10,
});

// Un único marco para todos los modales del juego (480 × 270).
export const MODAL_SIZE = Object.freeze({
  width: 430,
  height: 214,
});

export const getModalFrame = (gameWidth, gameHeight) => {
  const bottom = gameHeight - UI_SPACING.modalFooterReserve;
  const top = bottom - MODAL_SIZE.height;
  return Object.freeze({
    x: gameWidth / 2,
    y: (top + bottom) / 2,
    top,
    bottom,
    width: MODAL_SIZE.width,
    height: MODAL_SIZE.height,
  });
};

// Geometría propia del tutorial: incluye las seis filas y el botón VOLVER dentro
// del mismo rango de mapeo, sin que el clamp mande ambos al borde inferior.
export const TUTORIAL_MODAL_LAYOUT = Object.freeze({
  sourceTop: 122,
  sourceBottom: 266,
  rowCenters: Object.freeze([145, 163, 181, 199, 217, 235]),
  cardHeight: 16,
  backButtonY: 250,
  backButtonHeight: 15,
});

export const contentWidth = (width, gutter = UI_SPACING.contentGutter) =>
  Math.max(0, width - gutter * 2);

export const insetSize = (size) =>
  Math.max(0, size - UI_SPACING.panelFrame * 2);

export const mapPanelY = (value, sourceStart, sourceEnd, targetStart, targetEnd) => {
  if (sourceEnd <= sourceStart) return targetStart;
  const progress = Math.max(0, Math.min(1, (value - sourceStart) / (sourceEnd - sourceStart)));
  return Math.round(targetStart + (targetEnd - targetStart) * progress);
};


/** Centros de una columna de botones, medidos desde la línea del encabezado. */
export const getStackedButtonPositions = (
  count,
  headerRuleY,
  {
    buttonHeight = 16,
    headerGap = UI_SPACING.menuButtonHeaderGap,
    rowGap = UI_SPACING.menuButtonRowGap,
  } = {},
) => {
  const total = Math.max(0, Math.floor(Number(count) || 0));
  if (!total || !Number.isFinite(headerRuleY)) return [];
  const height = Math.max(1, Number(buttonHeight) || 16);
  const topGap = Math.max(0, Number(headerGap) || 0);
  const spacing = Math.max(0, Number(rowGap) || 0);
  const firstCenter = headerRuleY + topGap + height / 2;
  return Array.from({ length: total }, (_, index) =>
    firstCenter + index * (height + spacing),
  );
};
