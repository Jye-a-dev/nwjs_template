/* global process, fetch, setTimeout */
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function readDotEnvPort() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return '7000';
  const content = fs.readFileSync(envPath, 'utf8');
  const match = content.match(/^PORT\s*=\s*(\d+)/m);
  return match?.[1] ?? '7000';
}

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server not ready yet
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for Vite dev server at ${url}`);
}

const port = process.env.PORT || readDotEnvPort();
const isWin = process.platform === 'win32';
const env = { ...process.env, PORT: String(port) };

// Compile main/bg-script first so dist/main/bg-script.js is ready
execSync(isWin ? 'cmd.exe /c npm run build:main' : 'npm run build:main', { stdio: 'inherit', env });

// Prepare temporary NW.js dev manifest pointing to Vite dev server port
const rootPkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
const devAppDir = path.resolve(process.cwd(), 'dist', 'dev-app');
fs.mkdirSync(devAppDir, { recursive: true });

fs.writeFileSync(
  path.join(devAppDir, 'bg-script.js'),
  "import('../main/bg-script.js').catch((err) => console.error('[nwjs-dev] Failed to load bg-script:', err));\n",
);

fs.writeFileSync(
  path.join(devAppDir, 'package.json'),
  JSON.stringify(
    {
      name: rootPkg.name,
      version: rootPkg.version,
      type: rootPkg.type,
      main: `http://localhost:${port}`,
      'bg-script': 'bg-script.js',
      'node-remote': [`http://localhost:${port}/*`, 'http://localhost/*'],
      window: rootPkg.window,
    },
    null,
    2,
  ),
);

const viteProc = spawn(isWin ? 'cmd.exe' : 'npx', isWin ? ['/c', 'npx', 'vite'] : ['vite'], {
  stdio: 'inherit',
  env,
});

const cleanup = () => {
  if (!viteProc.killed) {
    if (isWin && viteProc.pid) {
      try {
        execSync(`taskkill /pid ${viteProc.pid} /T /F`, { stdio: 'ignore' });
      } catch {
        // ignore
      }
    } else {
      viteProc.kill('SIGTERM');
    }
  }
};

process.on('SIGINT', () => {
  cleanup();
  process.exit(0);
});
process.on('SIGTERM', () => {
  cleanup();
  process.exit(0);
});

try {
  await waitForServer(`http://localhost:${port}`);
  const nwProc = spawn(
    isWin ? 'cmd.exe' : 'npx',
    isWin ? ['/c', 'npx', 'nw', devAppDir] : ['npx', 'nw', devAppDir],
    { stdio: 'inherit', env },
  );

  nwProc.on('exit', (code) => {
    cleanup();
    process.exit(code ?? 0);
  });
} catch (err) {
  console.error(err);
  cleanup();
  process.exit(1);
}
