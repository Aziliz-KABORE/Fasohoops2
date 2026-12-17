import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const distDir = path.resolve('.next');
const staticDir = path.join(distDir, 'static');
const appPaths = JSON.parse(await readFile(path.join(distDir, 'server/app-paths-manifest.json'), 'utf8'));
const buildManifest = JSON.parse(await readFile(path.join(distDir, 'build-manifest.json'), 'utf8'));
const sharedChunks = buildManifest.rootMainFiles;
const legacyPolyfills = new Set(buildManifest.polyfillFiles);
const results = [];

async function bundleBytes(chunks) {
  const uniqueChunks = [...new Set(chunks)];
  let total = 0;
  for (const chunk of uniqueChunks) {
    const content = await readFile(
      path.join(staticDir, decodeURIComponent(chunk.replace(/^static\//, ''))),
    );
    total += gzipSync(content).byteLength;
  }
  return total;
}

for (const [route, pageFile] of Object.entries(appPaths)) {
  if (!pageFile.endsWith('/page.js')) continue;
  const manifestPath = path.join(distDir, 'server', pageFile.replace(/\.js$/, '_client-reference-manifest.js'));
  const manifestSource = await readFile(manifestPath, 'utf8');
  const routeChunks = [...manifestSource.matchAll(/static\/chunks\/[^"'\\]+\.js/g)]
    .map(([chunk]) => chunk)
    .filter((chunk) => !legacyPolyfills.has(chunk));
  results.push({ route, gzipBytes: await bundleBytes([...sharedChunks, ...routeChunks]) });
}

if (results.length === 0) throw new Error('No App Router page bundles found in the Next.js build.');
results.sort((left, right) => right.gzipBytes - left.gzipBytes);
const largest = results[0];
const kib = (largest.gzipBytes / 1024).toFixed(1);
console.log(`Largest App Router first-load bundle: ${largest.route} — ${kib} KiB gzip`);

if (largest.gzipBytes > 250 * 1024) {
  console.error('Bundle budget exceeded: 250 KiB gzip for modern browsers.');
  process.exitCode = 1;
} else {
  console.log('Bundle budget: 250 KiB gzip for modern browsers — passed.');
}
