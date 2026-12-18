import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HAXE_VERSION = '4.3.7';
const NEKO_VERSION = '2.4.0';
const HAXE_ARCHIVE_URL = 'https://github.com/HaxeFoundation/haxe/releases/download/4.3.7/haxe-4.3.7-linux64.tar.gz';
const NEKO_ARCHIVE_URL = 'https://github.com/HaxeFoundation/neko/releases/download/v2-4-0/neko-2.4.0-linux64.tar.gz';
// SHA-256 for the official Haxe 4.3.7 Linux x64 archive.
const HAXE_ARCHIVE_SHA256 = 'a156b3d039daa572f1f9329870ee753e3c39b7514fe8c818069323579659acca';
const WORK_ROOT = path.join(os.tmpdir(), 'axem-haxe-' + HAXE_VERSION);
const HAXE_ARCHIVE_PATH = path.join(WORK_ROOT, 'haxe-' + HAXE_VERSION + '.tar.gz');
const NEKO_ARCHIVE_PATH = path.join(WORK_ROOT, 'neko-' + NEKO_VERSION + '.tar.gz');
const HAXE_ROOT = path.join(WORK_ROOT, 'haxe-runtime');
const NEKO_ROOT = path.join(WORK_ROOT, 'neko-runtime');
const HAXELIB_HOME = path.join(WORK_ROOT, 'haxelib');

function run(command, args, env, label) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: 'inherit',
    env,
  });
  if (result.error) throw new Error(label + ': ' + result.error.message);
  if (result.status !== 0) throw new Error(label + ' terminó con código ' + result.status + '.');
}

async function findEntry(root, name, maxDepth = 5, directoriesOnly = false) {
  const queue = [{ directory: root, depth: 0 }];
  while (queue.length) {
    const current = queue.shift();
    const entries = await fs.readdir(current.directory, { withFileTypes: true });
    for (const entry of entries) {
      const candidate = path.join(current.directory, entry.name);
      if (entry.name === name && (directoriesOnly ? entry.isDirectory() : (entry.isFile() || entry.isSymbolicLink()))) {
        return candidate;
      }
      if (entry.isDirectory() && current.depth < maxDepth) {
        queue.push({ directory: candidate, depth: current.depth + 1 });
      }
    }
  }
  return null;
}

async function installHaxe() {
  if (process.platform !== 'linux' || process.arch !== 'x64') {
    throw new Error('El build de Vercel requiere el paquete oficial de Haxe Linux x64.');
  }

  await fs.rm(WORK_ROOT, { recursive: true, force: true });
  await fs.mkdir(HAXE_ROOT, { recursive: true });
  await fs.mkdir(NEKO_ROOT, { recursive: true });

  console.log('Descargando Haxe ' + HAXE_VERSION + ' para el build de Vercel...');
  const haxeResponse = await fetch(HAXE_ARCHIVE_URL, { redirect: 'follow' });
  if (!haxeResponse.ok) {
    throw new Error('No se pudo descargar Haxe: HTTP ' + haxeResponse.status + '.');
  }

  const haxeArchive = Buffer.from(await haxeResponse.arrayBuffer());
  const digest = createHash('sha256').update(haxeArchive).digest('hex');
  if (digest !== HAXE_ARCHIVE_SHA256) {
    throw new Error('El SHA-256 del paquete Haxe no coincide; se cancela el build por seguridad.');
  }
  if (haxeArchive[0] !== 0x1f || haxeArchive[1] !== 0x8b) {
    throw new Error('La descarga de Haxe no es un archivo gzip válido.');
  }
  await fs.writeFile(HAXE_ARCHIVE_PATH, haxeArchive);
  run('tar', ['-xzf', HAXE_ARCHIVE_PATH, '-C', HAXE_ROOT], process.env, 'Extraer Haxe');

  console.log('Descargando Neko ' + NEKO_VERSION + ', runtime requerido por Haxelib...');
  const nekoResponse = await fetch(NEKO_ARCHIVE_URL, { redirect: 'follow' });
  if (!nekoResponse.ok) {
    throw new Error('No se pudo descargar Neko: HTTP ' + nekoResponse.status + '.');
  }
  const nekoArchive = Buffer.from(await nekoResponse.arrayBuffer());
  if (nekoArchive[0] !== 0x1f || nekoArchive[1] !== 0x8b) {
    throw new Error('La descarga de Neko no es un archivo gzip válido.');
  }
  await fs.writeFile(NEKO_ARCHIVE_PATH, nekoArchive);
  run('tar', ['-xzf', NEKO_ARCHIVE_PATH, '-C', NEKO_ROOT], process.env, 'Extraer Neko');

  const haxeBinary = await findEntry(HAXE_ROOT, 'haxe');
  const haxelibBinary = await findEntry(HAXE_ROOT, 'haxelib');
  const stdDirectory = await findEntry(HAXE_ROOT, 'std', 6, true);
  const nekoBinary = await findEntry(NEKO_ROOT, 'neko');
  const nekoLibrary = await findEntry(NEKO_ROOT, 'libneko.so.2');

  if (!haxeBinary || !haxelibBinary || !stdDirectory) {
    throw new Error('El paquete Haxe no contiene haxe, haxelib y std en las rutas esperadas.');
  }
  if (!nekoBinary || !nekoLibrary) {
    throw new Error('El paquete Neko no contiene el runtime y libneko.so.2.');
  }

  const haxeHome = path.dirname(haxeBinary);
  const nekoHome = path.dirname(nekoBinary);
  const nekoLibraryHome = path.dirname(nekoLibrary);
  const libraryPaths = [
    nekoHome,
    nekoLibraryHome,
    path.join(nekoHome, 'lib'),
    process.env.LD_LIBRARY_PATH || '',
  ].filter(Boolean);

  const env = {
    ...process.env,
    HAXEPATH: haxeHome,
    HAXE_STD_PATH: stdDirectory,
    NEKOPATH: nekoHome,
    LD_LIBRARY_PATH: [...new Set(libraryPaths)].join(path.delimiter),
    PATH: [haxeHome, nekoHome, process.env.PATH || ''].filter(Boolean).join(path.delimiter),
  };

  run(haxeBinary, ['-version'], env, 'Verificar Haxe');
  run(nekoBinary, ['-version'], env, 'Verificar Neko');
  await fs.mkdir(HAXELIB_HOME, { recursive: true });
  run(haxelibBinary, ['setup', HAXELIB_HOME], env, 'Configurar Haxelib');
  run(haxelibBinary, ['install', 'lime', '--quiet'], env, 'Instalar Lime');
  run(haxelibBinary, ['install', 'openfl', '--quiet'], env, 'Instalar OpenFL');
  run(haxelibBinary, ['install', 'flixel', '--quiet'], env, 'Instalar HaxeFlixel');

  return env;
}

async function main() {
  const env = await installHaxe();
  console.log('Compilando minijuegos HaxeFlixel...');
  run(process.execPath, ['scripts/build-haxeflixel.mjs'], env, 'Compilar HaxeFlixel');
  console.log('Compilando la aplicación Phaser con Vite...');
  run('npm', ['run', 'build'], env, 'Compilar Vite');
  console.log('Build de Vercel completo: HaxeFlixel y Phaser generados desde sus fuentes.');
}

main().catch((error) => {
  console.error('Falló el build de Vercel:', error);
  process.exitCode = 1;
});
