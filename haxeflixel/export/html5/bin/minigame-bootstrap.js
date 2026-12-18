(function () {
  window.addEventListener("touchmove", function (event) {
    event.preventDefault();
  }, { capture: false, passive: false });

  if (typeof window.devicePixelRatio !== "undefined" && window.devicePixelRatio > 2) {
    var viewport = document.getElementById("viewport");
    if (viewport) {
      viewport.setAttribute("content",
        "width=device-width, initial-scale=" + (2 / window.devicePixelRatio) + ", user-scalable=no");
    }
  }

  // Compatibilidad del bundle Haxe ya compilado: traduce sus nombres históricos
  // a las rutas originales de art/source sin mantener copias en assets/races.
  var legacyRacePrefix = ["assets", "races"].join("/");
  var legacyRaceAssets = {
    "axem-orange-bike.gif": "/art/source/sprites/results/male/axem-orange/axem-orange-bike.gif",
    "axem-orange-idle.gif": "/art/source/sprites/results/male/axem-orange/axem-orange-idle.gif",
    "axem-orange-run.gif": "/art/source/sprites/results/male/axem-orange/axem-orange-run.gif",
    "axem-orange-dash.gif": "/art/source/sprites/results/male/axem-orange/axem-orange-dash.gif",
    "axem-orange-jump.gif": "/art/source/sprites/results/male/axem-orange/axem-orange-jump.gif",
    "axem-red-bike.gif": "/art/source/sprites/references/axem-red/axem-red-bike.gif",
    "axem-red-bike-up.gif": "/art/source/sprites/references/axem-red/axem-red-bike-up.gif",
    "axem-red-bike-down.gif": "/art/source/sprites/references/axem-red/axem-red-bike-down.gif",
    "axem-red-idle.gif": "/art/source/sprites/references/axem-red/axem-red-aura-channelling-idle.gif",
    "axem-red-run.gif": "/art/source/sprites/references/axem-red/axem-red-aura-channelling-run.gif",
    "axem-red-dash.gif": "/art/source/sprites/references/axem-red/axem-red-aura-channelling-dash.gif",
    "axem-red-jump.gif": "/art/source/sprites/references/axem-red/axem-red-aura-channelling-jump.gif",
    "axem-white-bike.gif": "/art/source/sprites/results/male/axem-white/axem-white-bike.gif",
    "axem-white-bike-down.gif": "/art/source/sprites/results/male/axem-white/axem-white-bike-down.gif",
    "super-red-bike.gif": "/art/source/sprites/references/axem-red/super-red/super-red-bike.gif",
    "unpiloted-bike.gif": "/art/source/minigames/effects/bike/unpiloted-bike.gif",
    "unpiloted-bike_x4.gif": "/art/source/minigames/effects/bike/unpiloted-bike_x4.gif",
    "bike-shoot.gif": "/art/source/minigames/effects/bike/bike-shoot.gif",
    "bike-special-shoot.gif": "/art/source/minigames/effects/bike/bike-special-shoot.gif",
    "bomb.png": "/art/source/combat/pickups/bomb.png"
  };
  var imageSourceDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  if (imageSourceDescriptor && imageSourceDescriptor.get && imageSourceDescriptor.set) {
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      configurable: true,
      enumerable: imageSourceDescriptor.enumerable,
      get: function () {
        return imageSourceDescriptor.get.call(this);
      },
      set: function (value) {
        if (typeof value === "string" && value.indexOf(legacyRacePrefix + "/") === 0) {
          var assetName = value.slice(legacyRacePrefix.length + 1);
          value = legacyRaceAssets[assetName] || value;
        }
        imageSourceDescriptor.set.call(this, value);
      }
    });
  }

  var container = document.getElementById("openfl-content");
  var focusGameCanvas = function () {
    var canvas = container && container.querySelector("canvas");
    if (!canvas) return false;
    canvas.setAttribute("tabindex", "0");
    canvas.style.outline = "none";
    if (!canvas.__axemFocusBound) {
      canvas.__axemFocusBound = true;
      canvas.addEventListener("pointerdown", function () { canvas.focus(); });
      canvas.addEventListener("touchstart", function () { canvas.focus(); }, { passive: true });
    }
    canvas.focus();
    return true;
  };
  var observer = new MutationObserver(function () {
    if (focusGameCanvas()) observer.disconnect();
  });
  if (container) observer.observe(container, { childList: true, subtree: true });

  var startMinigame = function () {
    var fontReady = document.fonts && document.fonts.load
      ? document.fonts.load('8px "Press Start 2P"').then(function () { return document.fonts.ready; })
      : Promise.resolve();
    fontReady.catch(function () {}).then(function () {
      lime.embed("index", "openfl-content", 480, 270, { parameters: {} });
      focusGameCanvas();
    });
  };
  startMinigame();
}());
