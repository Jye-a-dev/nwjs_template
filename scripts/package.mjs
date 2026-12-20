import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import nwbuild from 'nw-builder';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const outDir = path.join(rootDir, 'build');
const isDryRun = process.argv.includes('--dry-run');

function resolvePlatform() {
  if (process.platform === 'win32') return 'win';
  if (process.platform === 'darwin') return 'osx';
  return 'linux';
}

function resolveArch() {
  if (process.arch === 'arm64') return 'arm64';
  if (process.arch === 'ia32') return 'ia32';
  return 'x64';
}

function prepareDistManifest() {
  const pkgRaw = fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8');
  const pkg = JSON.parse(pkgRaw);

  const distManifest = {
    name: pkg.name,
    version: pkg.version,
    description: pkg.description,
    type: 'module',
    main: 'renderer/index.html',
    'bg-script': 'main/bg-script.js',
    window: pkg.window,
  };

  fs.writeFileSync(
    path.join(distDir, 'package.json'),
    `${JSON.stringify(distManifest, null, 2)}\n`,
    'utf-8',
  );
}

async function main() {
  if (!fs.existsSync(path.join(distDir, 'renderer', 'index.html'))) {
    throw new Error('Missing dist/renderer/index.html. Run "npm run build" first.');
  }
  if (!fs.existsSync(path.join(distDir, 'main', 'bg-script.js'))) {
    throw new Error('Missing dist/main/bg-script.js. Run "npm run build" first.');
  }

  prepareDistManifest();

  const options = {
    mode: 'build',
    version: '0.122.0',
    flavor: 'normal',
    platform: resolvePlatform(),
    arch: resolveArch(),
    srcDir: distDir,
    outDir,
    cacheDir: path.join(rootDir, 'cache'),
    glob: false,
  };

  if (isDryRun) {
    console.log('[package:dry-run] Validated dist/ manifest and nw-builder options:', options);
    return;
  }

  await nwbuild(options);
  console.log(`[package] NW.js bundle created at ${outDir}`);
}

main().catch((err) => {
  console.error('[package] Failed:', err);
  process.exit(1);
});
