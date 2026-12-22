import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const nextBin = require.resolve('next/dist/bin/next');
const port = process.env.PORT ?? '3000';

const env = {
  ...process.env,
  NEXT_PUBLIC_ENABLE_MOCKS: process.env.NEXT_PUBLIC_ENABLE_MOCKS ?? 'true',
  NODE_ENV: 'development',
};

const portCheck = spawnSync(process.execPath, ['scripts/check-port.mjs', port], {
  cwd: frontendDir,
  env,
  stdio: 'inherit',
});

if (portCheck.status !== 0) process.exit(portCheck.status ?? 1);

const preparation = spawnSync(process.execPath, ['scripts/prepare-msw-worker.mjs'], {
  cwd: frontendDir,
  env,
  stdio: 'inherit',
});

if (preparation.status !== 0) process.exit(preparation.status ?? 1);

const next = spawn(process.execPath, [nextBin, 'dev', '--webpack', '--hostname', '0.0.0.0', '--port', port], {
  cwd: frontendDir,
  env,
  stdio: 'inherit',
});

const forwardSignal = (signal) => next.kill(signal);
process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));
next.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
