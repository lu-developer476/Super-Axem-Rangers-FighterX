import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECT = path.join(ROOT, 'haxeflixel');
const OUTPUT = path.join(PROJECT, 'export', 'html5', 'bin');
const SOURCE_ROOT = path.join(ROOT, 'art', 'source');

// Lime cambia estos sellos en cada compilación aunque el contenido sea idéntico.
// Se fijan para evitar commits automáticos causados únicamente por ruido de build.
const STABLE_LIME_BUILD_VERSION = '554';
const STABLE_ASSET_CACHE_VERSION = 386018;

// Las fuentes siempre salen de art/source y conservan la subcarpeta propietaria.
// El nombre de destino solo adapta la URL que consume el runtime HTML5.
const RACE_GIF_ASSETS = [
  'sprites/results/male/axem-orange/axem-orange-bike.gif',
  'minigames/effects/bike/unpiloted-bike.gif',
  'minigames/effects/bike/unpiloted-bike_x4.gif',
  'minigames/effects/bike/bike-shoot.gif',
  'minigames/effects/bike/bike-special-shoot.gif',
  'combat/pickups/bomb.png',
  'sprites/references/axem-red/axem-red-bike.gif',
  'sprites/references/axem-red/axem-red-bike-up.gif',
  'sprites/references/axem-red/axem-red-bike-down.gif',
  'sprites/references/axem-red/super-red/super-red-bike.gif',
  'sprites/results/male/axem-white/axem-white-bike.gif',
  'sprites/results/male/axem-white/axem-white-bike-down.gif',
  'sprites/results/male/axem-orange/axem-orange-idle.gif',
  'sprites/results/male/axem-orange/axem-orange-run.gif',
  'sprites/results/male/axem-orange/axem-orange-dash.gif',
  'sprites/results/male/axem-orange/axem-orange-jump.gif',
  'sprites/references/axem-red/axem-red-aura-channelling-idle.gif',
  'sprites/references/axem-red/axem-red-aura-channelling-run.gif',
  'sprites/references/axem-red/axem-red-aura-channelling-dash.gif',
  'sprites/references/axem-red/axem-red-aura-channelling-jump.gif',
]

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
  "  // Compatibilidad de los nombres de recursos usados por el bundle Haxe compilado.",
  "  // Cada referencia se resuelve al archivo original; no se crean copias de assets.",
  "  var legacyRacePrefix = [\"assets\", \"races\"].join(\"/\");",
  "  var legacyRaceAssets = {\"axem-orange-bike.gif\":\"/art/source/sprites/results/male/axem-orange/axem-orange-bike.gif\",\"axem-orange-idle.gif\":\"/art/source/sprites/results/male/axem-orange/axem-orange-idle.gif\",\"axem-orange-run.gif\":\"/art/source/sprites/results/male/axem-orange/axem-orange-run.gif\",\"axem-orange-dash.gif\":\"/art/source/sprites/results/male/axem-orange/axem-orange-dash.gif\",\"axem-orange-jump.gif\":\"/art/source/sprites/results/male/axem-orange/axem-orange-jump.gif\",\"axem-red-bike.gif\":\"/art/source/sprites/references/axem-red/axem-red-bike.gif\",\"axem-red-bike-up.gif\":\"/art/source/sprites/references/axem-red/axem-red-bike-up.gif\",\"axem-red-bike-down.gif\":\"/art/source/sprites/references/axem-red/axem-red-bike-down.gif\",\"axem-red-idle.gif\":\"/art/source/sprites/references/axem-red/axem-red-aura-channelling-idle.gif\",\"axem-red-run.gif\":\"/art/source/sprites/references/axem-red/axem-red-aura-channelling-run.gif\",\"axem-red-dash.gif\":\"/art/source/sprites/references/axem-red/axem-red-aura-channelling-dash.gif\",\"axem-red-jump.gif\":\"/art/source/sprites/references/axem-red/axem-red-aura-channelling-jump.gif\",\"axem-white-bike.gif\":\"/art/source/sprites/results/male/axem-white/axem-white-bike.gif\",\"axem-white-bike-down.gif\":\"/art/source/sprites/results/male/axem-white/axem-white-bike-down.gif\",\"super-red-bike.gif\":\"/art/source/sprites/references/axem-red/super-red/super-red-bike.gif\",\"unpiloted-bike.gif\":\"/art/source/minigames/effects/bike/unpiloted-bike.gif\",\"unpiloted-bike_x4.gif\":\"/art/source/minigames/effects/bike/unpiloted-bike_x4.gif\",\"bike-shoot.gif\":\"/art/source/minigames/effects/bike/bike-shoot.gif\",\"bike-special-shoot.gif\":\"/art/source/minigames/effects/bike/bike-special-shoot.gif\",\"bomb.png\":\"/art/source/combat/pickups/bomb.png\"};",
  "  var rewriteLegacyRaceUrl = function (value) {",
  "    if (typeof value !== \"string\") return value;",
  "    var marker = legacyRacePrefix + \"/\";",
  "    var markerIndex = value.indexOf(marker);",
  "    if (markerIndex < 0) return value;",
  "    var remainder = value.slice(markerIndex + marker.length);",
  "    var suffixIndex = remainder.search(/[?#]/);",
  "    var assetName = suffixIndex < 0 ? remainder : remainder.slice(0, suffixIndex);",
  "    var suffix = suffixIndex < 0 ? \"\" : remainder.slice(suffixIndex);",
  "    var sourceUrl = legacyRaceAssets[assetName];",
  "    return sourceUrl ? sourceUrl + suffix : value;",
  "  };",
  "  var imageSourceDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, \"src\");",
  "  if (imageSourceDescriptor && imageSourceDescriptor.get && imageSourceDescriptor.set) {",
  "    Object.defineProperty(HTMLImageElement.prototype, \"src\", {",
  "      configurable: true,",
  "      enumerable: imageSourceDescriptor.enumerable,",
  "      get: function () { return imageSourceDescriptor.get.call(this); },",
  "      set: function (value) { imageSourceDescriptor.set.call(this, rewriteLegacyRaceUrl(value)); }",
  "    });",
  "  }",
  "  var originalXhrOpen = XMLHttpRequest.prototype.open;",
  "  XMLHttpRequest.prototype.open = function () {",
  "    var args = Array.prototype.slice.call(arguments);",
  "    args[1] = rewriteLegacyRaceUrl(args[1]);",
  "    return originalXhrOpen.apply(this, args);",
  "  };",
  "  if (typeof window.fetch === \"function\") {",
  "    var originalFetch = window.fetch;",
  "    window.fetch = function (input, init) {",
  "      var inputUrl = typeof input === \"string\" ? input : (input && typeof input.url === \"string\" ? input.url : null);",
  "      var rewrittenUrl = rewriteLegacyRaceUrl(inputUrl);",
  "      if (!inputUrl || rewrittenUrl === inputUrl) return originalFetch.call(this, input, init);",
  "      if (typeof input === \"string\" || (typeof URL !== \"undefined\" && input instanceof URL)) {",
  "        return originalFetch.call(this, rewrittenUrl, init);",
  "      }",
  "      if (typeof Request !== \"undefined\" && input instanceof Request) {",
  "        return originalFetch.call(this, new Request(rewrittenUrl, input), init);",
  "      }",
  "      return originalFetch.call(this, input, init);",
  "    };",
  "  }",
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
  '  var startMinigame = function () {',
  '    var fontReady = document.fonts && document.fonts.load',
  '      ? Promise.race([',
  '          document.fonts.load(\'8px "Press Start 2P"\').then(function () { return document.fonts.ready; }),',
  '          new Promise(function (resolve) { window.setTimeout(resolve, 900); })',
  '        ])',
  '      : Promise.resolve();',
  '    fontReady.catch(function () {}).then(function () {',
  '      if (typeof lime === "undefined" || typeof lime.embed !== "function") {',
  '        console.error("HaxeFlixel no está disponible: no se pudo inicializar Lime.");',
  '        return;',
  '      }',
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
    '  <link rel="icon" type="image/gif" href="/favicon.gif?v=20261218">',
    '  <link rel="shortcut icon" type="image/gif" href="/favicon.gif?v=20261218">',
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
    '      left: 50%;',
    '      top: 50%;',
    '      transform: translate(-50%, -50%);',
    '      width: min(100vw, 177.7778dvh);',
    '      height: min(100dvh, 56.25vw);',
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
    '      image-rendering: crisp-edges;',
    '    }',
    '  </style>',
  ].join(String.fromCharCode(10));
  const styleBlockPattern = /<style\b[^>]*>[\s\S]*?<\/style>/i;
  if (!styleBlockPattern.test(html)) {
    throw new Error('La plantilla HTML5 de Lime no contiene un bloque <style> para reemplazar.');
  }
  html = html.replace(styleBlockPattern, responsiveCanvasStyles);
  if (/@font-face|font-family|filter\s*:\s*blur|backdrop-filter/i.test(html)) {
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
  const bootstrapTemplate = await fs.readFile(path.join(PROJECT, 'templates', 'html5', 'template', 'minigame-bootstrap.js'), 'utf8');
  await fs.writeFile(path.join(OUTPUT, 'minigame-bootstrap.js'), bootstrapTemplate);
}


async function verifyRaceAssetSources() {
  for (const source of RACE_GIF_ASSETS) {
    const sourcePath = path.join(SOURCE_ROOT, source);
    try {
      await fs.access(sourcePath);
    } catch {
      throw new Error('No existe el recurso fuente en art/source/' + source);
    }
  }
}

async function main() {
  await verifyRaceAssetSources();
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
  // Lime conserva el bundle HTML5 en su salida estándar; los sprites se cargan
  // directamente desde art/source/sprites/ y no se duplican bajo public/.
  await fs.rm(path.join(OUTPUT, 'assets', 'races'), { recursive: true, force: true });
  await fs.rm(path.join(OUTPUT, 'favicon.gif'), { force: true });
  await fs.rm(path.join(OUTPUT, 'favicon.png'), { force: true });
  console.log('HaxeFlixel compilado en haxeflixel/export/html5/bin; sin copias de sprites en public/.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
