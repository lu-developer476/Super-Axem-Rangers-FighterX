/**
 * Displays either a native effect GIF or an explicitly timed frame sequence.
 * Character GIFs use generated sprite sheets so their action duration is
 * controlled by the shared combat animation timing table.
 */
export class GifOverlay {
  constructor(scene, {
    width = 150,
    height = 100,
    depth = 100,
    originX = 0.5,
    originY = 1,
  } = {}) {
    const container = document.createElement('div');
    Object.assign(container.style, {
      position: 'relative',
      width: width + 'px',
      height: height + 'px',
      overflow: 'hidden',
      backgroundRepeat: 'no-repeat',
      imageRendering: 'pixelated',
      pointerEvents: 'none',
      userSelect: 'none',
    });

    // Phaser controla la transformación del nodo raíz (posición y escala).
    // El espejo debe aplicarse en un hijo para no sobrescribir ese transform.
    const content = document.createElement('div');
    Object.assign(content.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      transformOrigin: 'center center',
      backgroundRepeat: 'no-repeat',
    });

    const image = document.createElement('img');
    image.alt = '';
    image.draggable = false;
    image.decoding = 'async';
    Object.assign(image.style, {
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      objectPosition: 'center bottom',
      imageRendering: 'pixelated',
      pointerEvents: 'none',
      userSelect: 'none',
      display: 'block',
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      maxWidth: 'none',
      maxHeight: 'none',
    });
    content.appendChild(image);
    container.appendChild(content);

    this.container = container;
    this.content = content;
    this.image = image;
    this.source = null;
    this.width = width;
    this.height = height;
    this.sequence = null;
    this.frameIndex = -1;
    this.currentSheetUrl = null;
    this.ready = false;
    this.visibleRequested = false;
    this.loadRevision = 0;
    this.onReady = null;
    this.onError = null;
    this.dom = scene.add.dom(0, 0, container)
      .setOrigin(originX, originY)
      .setDepth(depth)
      .setVisible(false);
  }

  setSource(source) {
    const nextSource = source ?? null;
    if (this.source === nextSource && (this.ready || !nextSource)) {
      if (!nextSource) this.dom.setVisible(false);
      return;
    }

    this.source = nextSource;
    this.sequence = null;
    this.frameIndex = -1;
    this.currentSheetUrl = null;
    this.content.style.backgroundImage = 'none';
    this.content.style.backgroundSize = '';
    this.content.style.backgroundPosition = '';
    this.container.style.width = this.width + 'px';
    this.container.style.height = this.height + 'px';
    this.content.style.width = '100%';
    this.content.style.height = '100%';
    this.image.style.display = 'block';

    if (!nextSource) {
      this.loadRevision += 1;
      this.ready = false;
      this.image.onload = null;
      this.image.onerror = null;
      this.image.removeAttribute('src');
      this.dom.setVisible(false);
      return;
    }

    this.#loadSource(nextSource);
  }

  setSequence(sequence) {
    if (!sequence?.sheets?.length || !sequence.frameCount || !sequence.frameWidth || !sequence.frameHeight) {
      this.setSource(null);
      return;
    }

    this.source = sequence.sheets[0].url;
    this.sequence = sequence;
    this.frameIndex = -1;
    this.currentSheetUrl = null;
    this.image.style.display = 'none';
    this.container.style.width = sequence.frameWidth + 'px';
    this.container.style.height = sequence.frameHeight + 'px';
    this.content.style.width = sequence.frameWidth + 'px';
    this.content.style.height = sequence.frameHeight + 'px';
    this.content.style.backgroundImage = 'none';
    this.content.style.backgroundSize = '';
    this.content.style.backgroundPosition = '';
    this.setFrame(0);
    this.#loadSource(sequence.sheets[0].url);
  }

  setFrame(index) {
    if (!this.sequence) return;
    const frame = Math.max(0, Math.min(this.sequence.frameCount - 1, Math.floor(index)));
    if (frame === this.frameIndex) return;
    const page = this.sequence.sheets.find((sheet) =>
      frame >= sheet.startFrame && frame < sheet.startFrame + sheet.frameCount
    );
    if (!page) return;

    if (this.currentSheetUrl !== page.url) {
      this.currentSheetUrl = page.url;
      this.content.style.backgroundImage = 'url("' + page.url + '")';
      this.content.style.backgroundSize = page.sheetWidth + 'px ' + page.sheetHeight + 'px';
    }

    const localFrame = frame - page.startFrame;
    const column = localFrame % page.columns;
    const row = Math.floor(localFrame / page.columns);
    this.content.style.backgroundPosition =
      '-' + (column * this.sequence.frameWidth) + 'px -' + (row * this.sequence.frameHeight) + 'px';
    this.frameIndex = frame;
  }

  sync({
    x,
    y,
    scale = 1,
    alpha = 1,
    flipX = false,
    depth,
    visible = true,
  }) {
    this.dom.setPosition(x, y);
    this.dom.setScale(scale);
    this.dom.setAlpha(alpha);
    if (depth !== undefined) this.dom.setDepth(depth);
    this.visibleRequested = Boolean(visible && this.source);
    this.content.style.transform = flipX ? 'scaleX(-1)' : 'none';
    this.dom.setVisible(Boolean(this.visibleRequested && this.ready));
  }

  #loadSource(source) {
    const revision = ++this.loadRevision;
    this.ready = false;
    this.dom.setVisible(false);
    this.image.onload = () => {
      if (revision !== this.loadRevision) return;
      this.ready = true;
      this.onReady?.(source);
      this.dom.setVisible(this.visibleRequested);
    };
    this.image.onerror = () => {
      if (revision !== this.loadRevision) return;
      this.ready = false;
      this.dom.setVisible(false);
      this.onError?.(source);
    };
    this.image.removeAttribute('src');
    this.image.src = source;
  }

  destroy() {
    this.dom.destroy();
  }
}
