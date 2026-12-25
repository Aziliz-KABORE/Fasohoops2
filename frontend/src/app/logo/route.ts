import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export const dynamic = 'force-dynamic';

function detectImageMime(bytes: Uint8Array): string | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'image/png';
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return 'image/gif';
  }
  const head = Buffer.from(bytes.subarray(0, 256)).toString('utf8').trimStart();
  if (head.startsWith('<svg') || head.startsWith('<?xml')) {
    return 'image/svg+xml';
  }
  return null;
}

async function tryReadImage(filePath: string): Promise<{ bytes: Uint8Array; mime: string } | null> {
  try {
    const bytes = await readFile(filePath);
    const mime = detectImageMime(bytes);
    if (!mime) {
      return null;
    }
    return { bytes, mime };
  } catch {
    return null;
  }
}

export async function GET(): Promise<Response> {
  const logoDir = path.join(process.cwd(), 'src', 'app', '(app)', 'logo.img');
  const preferredPath = path.join(logoDir, 'logo.img');

  const preferred = await tryReadImage(preferredPath);
  if (preferred) {
    return new Response(Buffer.from(preferred.bytes), {
      headers: {
        'Content-Type': preferred.mime,
        'Cache-Control': 'no-store',
      },
    });
  }

  try {
    const entries = (await readdir(logoDir)).sort();
    for (const entry of entries) {
      if (entry === 'logo.img') continue;
      const candidate = await tryReadImage(path.join(logoDir, entry));
      if (candidate) {
        return new Response(Buffer.from(candidate.bytes), {
          headers: {
            'Content-Type': candidate.mime,
            'Cache-Control': 'no-store',
          },
        });
      }
    }
  } catch {
    // Dossier logo.img absent ou illisible : repli vers public/logo.svg.
  }

  const fallbackLogoPath = path.join(process.cwd(), 'public', 'logo.svg');
  const fallbackBytes = await readFile(fallbackLogoPath);
  return new Response(Buffer.from(fallbackBytes), {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'no-store',
    },
  });
}
