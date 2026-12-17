import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = path.join(ROOT, 'haxeflixel');
const OUTPUT = path.join(PROJECT, 'export', 'html5', 'bin');
const PUBLIC_OUTPUT = path.join(ROOT, 'public', 'minigames');

// Lime cambia estos sellos en cada compilación aunque el contenido sea idéntico.
// Se fijan para evitar commits automáticos causados únicamente por ruido de build.
const STABLE_LIME_BUILD_VERSION = '554';
const STABLE_ASSET_CACHE_VERSION = 386018;

const RACE_GIF_ASSETS = [
  { source: 'art/source/minigames/races/axem-orange-bike.gif', destination: 'axem-orange-bike.gif' },
  { source: 'art/source/sprites/references/axem-red/axem-red-bike.gif', destination: 'axem-red-bike.gif' },
  { source: 'art/source/sprites/references/axem-red/axem-red-bike-up.gif', destination: 'axem-red-bike-up.gif' },
  { source: 'art/source/sprites/references/axem-red/axem-red-bike-down.gif', destination: 'axem-red-bike-down.gif' },
  { source: 'art/source/sprites/results/male/axem-orange/axem-orange-idle.gif', destination: 'axem-orange-idle.gif' },
  { source: 'art/source/sprites/results/male/axem-orange/axem-orange-run.gif', destination: 'axem-orange-run.gif' },
  { source: 'art/source/sprites/results/male/axem-orange/axem-orange-dash.gif', destination: 'axem-orange-dash.gif' },
  { source: 'art/source/sprites/results/male/axem-orange/axem-orange-jump.gif', destination: 'axem-orange-jump.gif' },
  { source: 'art/source/sprites/references/axem-red/axem-red-aura-channelling-idle.gif', destination: 'axem-red-idle.gif' },
  { source: 'art/source/sprites/references/axem-red/axem-red-aura-channelling-run.gif', destination: 'axem-red-run.gif' },
  { source: 'art/source/sprites/references/axem-red/axem-red-aura-channelling-dash.gif', destination: 'axem-red-dash.gif' },
];

const BOOTSTRAP = [
  '(function () {',
  '  window.addEventListener("touchmove", function (event) {',
  '    event.preventDefault();',
  '  }, { capture: false, passive: false });',
  '',
  '  if (typeof window.devicePixelRatio !== "undefined" && window.devicePixelRatio > 2) {',
  '    var viewport = document.getElementById("viewport");',
  '    if (viewport) {',
  '      viewport.setAttribute("content",',
  '        "width=device-width, initial-scale=" + (2 / window.devicePixelRatio) + ", user-scalable=no");',
  '    }',
  '  }',
  '',
  '  var container = document.getElementById("openfl-content");',
  '  var focusGameCanvas = function () {',
  '    var canvas = container && container.querySelector("canvas");',
  '    if (!canvas) return false;',
  '    canvas.setAttribute("tabindex", "0");',
  '    canvas.style.outline = "none";',
  '    if (!canvas.__axemFocusBound) {',
  '      canvas.__axemFocusBound = true;',
  '      canvas.addEventListener("pointerdown", function () { canvas.focus(); });',
  '      canvas.addEventListener("touchstart", function () { canvas.focus(); }, { passive: true });',
  '    }',
  '    canvas.focus();',
  '    return true;',
  '  };',
  '  var observer = new MutationObserver(function () {',
  '    if (focusGameCanvas()) observer.disconnect();',
  '  });',
  '  if (container) observer.observe(container, { childList: true, subtree: true });',
  '',
  '  var syncNativeGifOrientation = function () {',
  '    var layer = document.getElementById("axem-gif-overlay");',
  '    if (!layer) return;',
  '    var images = layer.querySelectorAll("img");',
  '    Array.prototype.forEach.call(images, function (image) {',
  '      var source = image.getAttribute("src") || "";',
  '      var leftFacingBike = /axem-(orange|red)-bike(-up|-down)?\\.gif(?:[?#].*)?$/i.test(source);',
  '      var leftFacingRedRunner = /axem-red-(aura-channelling-)?(idle|run|dash)\\.gif(?:[?#].*)?$/i.test(source);',
  '      if (!leftFacingBike && !leftFacingRedRunner) return;',
  '      var current = image.style.transform || "";',
  '      if (current.indexOf("scaleX(-1)") !== -1) return;',
  '      var remainder = current.replace(/scaleX\\(-1\\)\\s*/g, "").trim();',
  '      image.style.transform = "scaleX(-1)" + (remainder && remainder !== "none" ? " " + remainder : "");',
  '    });',
  '  };',
  '  var gifOrientationObserver = new MutationObserver(syncNativeGifOrientation);',
  '  if (container) gifOrientationObserver.observe(container, {',
  '    childList: true, subtree: true, attributes: true, attributeFilter: ["src", "style"]',
  '  });',
  '  syncNativeGifOrientation();',
  '',
  '  var startMinigame = function () {',
  '    var fontReady = document.fonts && document.fonts.load',
  '      ? document.fonts.load(\'8px "Press Start 2P"\').then(function () { return document.fonts.ready; })',
  '      : Promise.resolve();',
  '    fontReady.catch(function () {}).then(function () {',
  '      lime.embed("index", "openfl-content", 480, 270, { parameters: {} });',
  '      focusGameCanvas();',
  '    });',
  '  };',
  '  startMinigame();',
  '}());',
  '',
].join('\n');

async function normalizeGeneratedBundle() {
  const bundlePath = path.join(OUTPUT, 'index.js');
  let bundle = await fs.readFile(bundlePath, 'utf8');
  const buildPattern = /app\.meta\.h\["build"\] = "\d+";/g;
  const cachePattern = /(var lime_utils_AssetCache = function\(\) \{[\s\S]*?\n\tthis\.version = )\d+(;)/g;

  if ((bundle.match(buildPattern) || []).length !== 1 ||
      (bundle.match(cachePattern) || []).length !== 1) {
    throw new Error('No se pudieron normalizar los identificadores variables de Lime.');
  }

  bundle = bundle
    .replace(buildPattern, 'app.meta.h["build"] = "' + STABLE_LIME_BUILD_VERSION + '";')
    .replace(cachePattern, '$1' + STABLE_ASSET_CACHE_VERSION + '$2');
  await fs.writeFile(bundlePath, bundle);
}
async function prepareCspCompatibleHtml() {
  const htmlPath = path.join(OUTPUT, 'index.html');
  let html = await fs.readFile(htmlPath, 'utf8');

  if (!/id=["']openfl-content["']/.test(html)) {
    throw new Error('La plantilla HTML5 de Lime no contiene el contenedor #openfl-content esperado.');
  }
  if (!/<script\b[^>]*\bsrc=["']\.\/index\.js["'][^>]*><\/script>/i.test(html)) {
    throw new Error('La plantilla HTML5 de Lime no referencia ./index.js.');
  }

  // Lime inserta scripts inline para viewport/touch y lime.embed. Vercel usa
  // script-src 'self', por lo que se externalizan sin relajar la CSP.
  html = html.replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, (script, attributes) => (
    /\bsrc\s*=/.test(attributes) ? script : ''
  ));
  // Una sola fuente de favicon: GIF animado versionado en art/source.
  html = html.replace(/<link\b[^>]*\brel=["'](?:shortcut )?icon["'][^>]*>/gi, '');
  html = html.replace('</head>', [
    '  <link rel="preconnect" href="https://fonts.googleapis.com">',
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '  <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&amp;display=swap" rel="stylesheet">',
    '  <link rel="icon" type="image/gif" href="./favicon.gif">',
    '</head>',
  ].join(String.fromCharCode(10)));
  // Sustituye completamente el CSS generado por Lime. Su plantilla global
  // inyecta @font-face de Nokia/Monsterrat aunque la plantilla local no lo declare.
  // Dejamos únicamente reglas geométricas: sin fuentes ni filtros de renderizado.
  const responsiveCanvasStyles = [
    '  <style>',
    '    html, body {',
    '      margin: 0;',
    '      padding: 0;',
    '      width: 100%;',
    '      height: 100%;',
    '      overflow: hidden;',
    '      background: #000;',
    '    }',
    '    #openfl-content {',
    '      position: fixed;',
    '      inset: 0;',
    '      width: 100vw;',
    '      height: 100vh;',
    '      height: 100dvh;',
    '      margin: 0;',
    '      padding: 0;',
    '      overflow: hidden;',
    '      background: #000;',
    '    }',
    '    #openfl-content canvas {',
    '      position: absolute !important;',
    '      inset: 0 !important;',
    '      display: block;',
    '      width: 100% !important;',
    '      height: 100% !important;',
    '      margin: 0 !important;',
    '      max-width: none;',
    '      max-height: none;',
    '    }',
    '  </style>',
  ].join(String.fromCharCode(10));
  const styleBlockPattern = /<style\b[^>]*>[\s\S]*?<\/style>/i;
  if (!styleBlockPattern.test(html)) {
    throw new Error('La plantilla HTML5 de Lime no contiene un bloque <style> para reemplazar.');
  }
  html = html.replace(styleBlockPattern, responsiveCanvasStyles);
  if (/@font-face|image-rendering|font-family/i.test(html)) {
    throw new Error('La página HTML5 conserva CSS de fuentes o renderizado que debe eliminarse.');
  }

  if (/<script\b(?![^>]*\bsrc\s*=)[^>]*>/i.test(html)) {
    throw new Error('La página HTML5 conserva scripts inline no permitidos por la CSP.');
  }
  if (!/<script\b[^>]*\bsrc=["']\.\/index\.js["'][^>]*><\/script>/i.test(html)) {
    throw new Error('Se eliminó accidentalmente el script principal de HaxeFlixel.');
  }

  html = html.replace(
    /<\/body>/i,
    '  <script type="text/javascript" src="./minigame-bootstrap.js"></script>\n</body>',
  );
  await fs.writeFile(htmlPath, html);
  await fs.writeFile(path.join(OUTPUT, 'minigame-bootstrap.js'), BOOTSTRAP);
}

async function main() {
  const result = spawnSync('haxelib', ['run', 'lime', 'build', 'html5', '-release'], {
    cwd: PROJECT,
    stdio: 'inherit',
    env: process.env,
  });

  if (result.error) {
    throw new Error('No se pudo ejecutar Haxe/Lime. Instalá Haxe, Lime, OpenFL y HaxeFlixel antes de compilar.');
  }
  if (result.status !== 0) {
    throw new Error('Falló la compilación HTML5 de HaxeFlixel (código ' + result.status + ').');
  }

  try {
    await fs.access(path.join(OUTPUT, 'index.html'));
  } catch {
    throw new Error('Lime terminó sin generar export/html5/bin/index.html.');
  }

  // No publicar carreras con un selector vacío: cada mapa debe estar en el manifiesto de Lime.
  const manifestPath = path.join(OUTPUT, 'manifest', 'default.json');
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  const requiredMaps = [
    'assets/maps/minigames/terrestrial/ship-access.png',
    'assets/maps/minigames/terrestrial/subway.png',
    'assets/maps/minigames/racing/castle.png',
    'assets/maps/minigames/racing/train.png',
  ];
  const missingMaps = requiredMaps.filter((assetPath) => !manifest.assets.includes(encodeURIComponent(assetPath)));
  if (missingMaps.length) {
    throw new Error('HaxeFlixel no incorporó estos mapas al manifiesto: ' + missingMaps.join(', '));
  }

  await normalizeGeneratedBundle();
  await prepareCspCompatibleHtml();
  await fs.rm(PUBLIC_OUTPUT, { recursive: true, force: true });
  await fs.mkdir(PUBLIC_OUTPUT, { recursive: true });
  await fs.cp(OUTPUT, PUBLIC_OUTPUT, { recursive: true });
  await fs.copyFile(path.join(ROOT, 'art', 'source', 'favicon.gif'), path.join(PUBLIC_OUTPUT, 'favicon.gif'));
  const raceAssetsOutput = path.join(PUBLIC_OUTPUT, 'assets', 'races');
  await fs.mkdir(raceAssetsOutput, { recursive: true });
  for (const asset of RACE_GIF_ASSETS) {
    await fs.copyFile(
      path.join(ROOT, asset.source),
      path.join(raceAssetsOutput, asset.destination),
    );
  }
  console.log('HaxeFlixel compilado; mapas, animaciones GIF y favicon copiados a public/minigames/.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
