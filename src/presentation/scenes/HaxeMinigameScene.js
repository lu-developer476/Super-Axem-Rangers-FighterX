import Phaser from 'phaser';

/** Monta el minijuego HTML5 de HaxeFlixel sin compartir objetos de escena con Phaser. */
export class HaxeMinigameScene extends Phaser.Scene {
  constructor() {
    super('HaxeMinigameScene');
    this.host = null;
    this.frame = null;
    this.handleMessage = null;
  }

  init(data = {}) {
    this.mode = data.mode === 'land' ? 'land' : 'axem';
  }

  create() {
    const gameRoot = document.getElementById('game');
    if (!gameRoot) throw new Error('No existe el contenedor #game para el minijuego.');

    this.host = document.createElement('div');
    Object.assign(this.host.style, {
      position: 'fixed',
      inset: '0',
      width: '100vw',
      height: '100vh',
      zIndex: '1000',
      overflow: 'hidden',
      background: '#000',
    });

    this.frame = document.createElement('iframe');
    this.frame.title = this.mode === 'land' ? 'Carrera terrestre' : 'Carrera Axem';
    this.frame.src = new URL(`${import.meta.env.BASE_URL}arcade/races/index.html?mode=${this.mode}`, window.location.href).toString();
    this.frame.allow = 'autoplay; fullscreen';
    this.frame.referrerPolicy = 'strict-origin-when-cross-origin';
    this.frame.setAttribute('allowfullscreen', '');
    Object.assign(this.frame.style, {
      position: 'absolute',
      inset: '0',
      display: 'block',
      width: '100%',
      height: '100%',
      minWidth: '100%',
      minHeight: '100%',
      margin: '0',
      padding: '0',
      border: '0',
      background: '#000',
    });
    this.host.appendChild(this.frame);
    gameRoot.appendChild(this.host);

    this.handleMessage = (event) => {
      if (
        event.origin === window.location.origin &&
        event.source === this.frame?.contentWindow &&
        event.data?.type === 'axem-minigame-exit'
      ) {
        this.scene.start('MenuScene');
      }
    };
    window.addEventListener('message', this.handleMessage);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.#cleanup());
  }

  #cleanup() {
    if (this.handleMessage) window.removeEventListener('message', this.handleMessage);
    this.handleMessage = null;
    this.frame = null;
    this.host?.remove();
    this.host = null;
  }
}
