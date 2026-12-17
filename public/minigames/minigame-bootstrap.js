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
  var fontReady = document.fonts && document.fonts.load
    ? document.fonts.load('8px "Press Start 2P"').then(function () { return document.fonts.ready; })
    : Promise.resolve();
  fontReady.catch(function () {}).then(function () {
    lime.embed("index", "openfl-content", 480, 270, { parameters: {} });
  });
}());
