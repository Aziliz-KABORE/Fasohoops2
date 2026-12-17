import { copyFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(frontendDir, 'src/api/mocks/mockServiceWorker.js');
const destination = path.join(frontendDir, 'public/mockServiceWorker.js');
const clean = process.argv[2] === 'clean';
const mocksEnabled = process.env.NEXT_PUBLIC_ENABLE_MOCKS === 'true';

if (!clean && mocksEnabled && process.env.NODE_ENV !== 'production') {
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(source, destination);
} else {
  await rm(destination, { force: true });
}
