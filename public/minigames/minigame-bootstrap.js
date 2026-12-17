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

  var container = document.getElementById("openfl-content");
  var syncNativeGifOrientation = function () {
    var layer = document.getElementById("axem-gif-overlay");
    if (!layer) return;
    var images = layer.querySelectorAll("img");
    Array.prototype.forEach.call(images, function (image) {
      var source = image.getAttribute("src") || "";
      var leftFacingBike = /axem-(orange|red)-bike(-up|-down)?\.gif(?:[?#].*)?$/i.test(source);
      var leftFacingRedRunner = /axem-red-(aura-channelling-)?(idle|run|dash)\.gif(?:[?#].*)?$/i.test(source);
      if (!leftFacingBike && !leftFacingRedRunner) return;

      // La moto y el corredor Red originales miran a la izquierda. Se espejan
      // solo esas fuentes; se conserva cualquier rotación calculada al conducir.
      var current = image.style.transform || "";
      if (current.indexOf("scaleX(-1)") !== -1) return;
      var remainder = current.replace(/scaleX\(-1\)\s*/g, "").trim();
      image.style.transform = "scaleX(-1)" + (remainder && remainder !== "none" ? " " + remainder : "");
    });
  };

  var orientationObserver = new MutationObserver(syncNativeGifOrientation);
  if (container) {
    orientationObserver.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "style"]
    });
  }

  var fontReady = document.fonts && document.fonts.load
    ? document.fonts.load('8px "Press Start 2P"').then(function () { return document.fonts.ready; })
    : Promise.resolve();
  fontReady.catch(function () {}).then(function () {
    lime.embed("index", "openfl-content", 480, 270, { parameters: {} });
    syncNativeGifOrientation();
  });
}());
